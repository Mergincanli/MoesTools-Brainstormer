// The Sherman family, from manuals of its time and museum pieces. z = 0 is the middle of the turret ring.
import { oval, rect } from '../../shape.js'
import { sheet, skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { painted, stencil } from './rolling.js'
import { wheels } from '../../frames.js'

export const models = {}
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t
/** Olive drab. trim is canvas and wood, panel the black patches of Normandy. */
export const OLIVE = { main: '#69683f', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// ---------------------------------------------------------------- what the welded Shermans share
/** Half the width of the level middle of the engine deck. Outside of it the deck falls to the lower side plates: its shoulders. */
const LEVEL = 1.34
/**
 * The top of a welded hull. edge(z): how high the side plate reaches, z0: where that starts to fall, zr: its back corner, lean: how far the back plate leans, for each unit of height.
 * y(x, z): how high the roof is there; put(k, x, z, fn, turn): fn on it, +Y out of it, +Z to the front; back(k, x, y, fn, up): fn on the back plate; lid(k): the shape itself.
 */
export function roofOf(edge, z0, zr, lean) {
  const zt = -1.75, W = 2.2, yr = edge(zr) + .36, ze = zr + .36 * lean, deck = z => (z > zt ? 3.3 : 3.3 - (zt - z) / (zt - ze) * (3.3 - yr))
  const y = (x, z) => { const a = Math.abs(x), c = z > z0 ? W : z > zt ? lerp(W, LEVEL, (z0 - z) / (z0 - zt)) : LEVEL; return a <= c ? deck(z) : lerp(deck(z), edge(z), Math.min(1, (a - c) / (W - c + 1e-6))) }
  const put = (k, x, z, fn, turn = 0) => { const e = .06, n = [y(x - e, z) - y(x + e, z), 2 * e, y(x, z - e) - y(x, z + e)]; A.on(k, [x, y(x, z) + .008, z], n, () => (turn ? k.at(0, 0, 0, fn, [0, turn, 0]) : fn()), [0, 0, 1]) }
  return { y, put, yr, ze, back: (k, x, h, fn, up) => A.on(k, [x, h, ze - (yr - h) * lean], [0, lean, -1], fn, up), lid: k => A.prism(k, [[z0, 3.3, 2.19], [zt, 3.3, LEVEL], [ze, yr, LEVEL], [zr, edge(zr), 2.19]], { b: .045 }) }
}
/** The strip with its row of holes along the lower edge of a hull's side: the sand shields are bolted to it. */
const shieldStrip = (k, z, l) => k.mirror(() => { k.at(2.24, 2.07, z, () => A.brick(k, .06, .12, l)); k.one(() => { const n = Math.round(l / .56); for (let i = 0; i < n; i++) A.on(k, [2.272, 2.07, z + ((i + .5) / n - .5) * l], [1, 0, 0], () => k.lathe([[.032, 0], [0, .004]], { n: 5, m: 'ink' })) }) })
/** The foot of the aerial with its spring; the long whip is taken off. */
export const mastBase = k => { k.lathe([[.15, 0], [.15, .05], [.1, .07], [.1, .16], [.07, .2]], { n: 10, hi: [1] }); k.lathe([[.06, .19], [.075, .25], [.055, .31], [.07, .37], [.05, .43], [.055, .48], [.03, .54], [0, .55]], { n: 8, m: 'rubber' }) }
/** The siren on its bracket: it looks to +Z. */
export const siren = k => { k.at(0, .05, 0, () => A.brick(k, .1, .16, .12)); k.at(0, .2, 0, () => { k.lathe([[0, -.16], [.08, -.15], [.1, -.04], [.14, 0], [.14, .1], [.11, .12]], { axis: 'z', n: 12, hi: [4] }); k.lathe([[.115, .11], [0, .1]], { axis: 'z', n: 10, m: 'ink' }); k.lathe([[.045, .1], [.04, .14], [0, .145]], { axis: 'z', n: 7 }) }) }
/** The hook to lift the front of the hull by. */
const frontHook = k => { k.at(0, .04, -.02, () => A.brick(k, .26, .08, .2)); k.tube([[0, .02, -.04], [0, .22, -.02], [0, .34, .06], [0, .32, .19], [0, .2, .22]], .048, { n: 6, step: 2 }) }
/** The tail light in the loop of its guard: it looks to -Z. */
export const tailLamp = k => { k.at(0, .16, -.02, () => { k.lathe([[0, .12], [.08, .1], [.1, 0], [.1, -.1], [.08, -.12], [0, -.12]].reverse(), { axis: 'z', n: 10, m: 'main' }); k.lathe([[0, -.13], [.07, -.122]], { axis: 'z', n: 8, m: 'ink' }) }); k.tube([[-.17, 0, -.02], [-.17, .24, -.02], [0, .36, -.02], [.17, .24, -.02], [.17, 0, -.02]], .03, { n: 4, step: 2 }) }
/** The travel lock of the main gun, folded back on the front plate: two legs that meet in a clamp. */
export const travelLock = k => {
  k.one(() => { for (const s of [1, -1]) { k.at(s * .25, .06, -.02, () => A.brick(k, .14, .14, .16)); k.tube([[s * .25, .1, 0], [s * .17, .15, .34], [s * .09, .15, .66]], .045, { n: 6, step: 1 }) } })
  k.at(0, .15, .78, () => { k.lathe([[.1, -.05], [.17, -.05], [.17, .05], [.1, .05], [.1, -.05]], { n: 12, hi: [1] }); k.at(.17, 0, 0, () => A.brick(k, .12, .1, .1)) })
}
/** The cap of a fuel tank in its round splash guard. */
const fillerCap = k => { k.lathe([[.31, -.03], [.31, .13], [.27, .13], [.27, .02]], { n: 16, hi: [1] }); k.lathe([[.27, .025], [0, .025]], { n: 12, m: 'frame' }); k.lathe([[.16, .02], [.16, .1], [.1, .14], [0, .14]], { n: 10, hi: [1] }); k.at(0, .15, 0, () => A.brick(k, .3, .05, .07)) }

/** How high the side plate reaches at z: level under the turret, falling to the back. */
const edge = z => (z > .2 ? 3.3 : 3.3 - (.2 - z) * .145)
/** The top of the late welded hull. */
const TOP47 = roofOf(edge, .2, -4.684, .276)
/** The nose of the late hulls, seen from the side: [z, y]. */
export const NOSE47 = [[3.75, 2.14], [4.12, 2.1], [4.42, 1.98], [4.64, 1.74], [4.73, 1.44], [4.68, 1.14], [4.49, .9], [4.18, .77], [3.6, .76]]
/** The late welded hull with the smooth front plate at 47 degrees and large hatches. Returns the id of its walls, for signs on them; ids: an object that gets the id of the nose too. */
export function hull47(k, ids = {}) {
  castNose(k, NOSE47, [3.95, 1.45]); ids.nose = k.piece
  // the upper hull: front plate, roof, side plates that fall to the back, the level deck between its shoulders, the steep back plate that reaches lower between the tracks
  k.one(() => { A.prism(k, [[2.78, 3.3], [4.06, 2.12], [3.6, 2.08], [-4.6, 2.02], [-4.842, 2.02], [-4.684, edge(-4.684)], [.2, 3.3]], { w: 4.45, b: .055 }); TOP47.lid(k); A.prism(k, [[-4.2, 2.08], [-4.826, 2.08], [-4.93, 1.7], [-4.84, 1.7], [-4.2, 2.0]], { w: 2.74, b: .03 }) })
  // the tub between the tracks
  const on = k.piece; A.prism(k, [[4.0, 2.1], [4.0, .76], [-3.95, .8], [-4.5, 2.1]], { w: 2.72, b: 0 }); shieldStrip(k, -.34, 8.7); return on
}
/** The outlet of the V8 below the back plate, all across between the tracks. grille: the hinged one of fine bars of the last ones, else the fixed vanes in three parts. */
export function exhaustVanes(k, { grille = false } = {}) {
  k.at(0, 1.44, -4.5, () => A.brick(k, 2.6, .5, .1, { m: 'ink' })); const bar = (x, y, z, w, h, d, t) => k.at(x, y, z, () => A.brick(k, w, h, d), [t, 0, 0])
  if (grille) { k.one(() => { for (const s of [1, -1]) { for (let i = 0; i < 5; i++) bar(s * .66, 1.63 - i * .094, -4.94 + i * .035, 1.26, .034, .1, 0); for (let i = 0; i < 4; i++) bar(s * (.08 + i * .39), 1.44, -4.87, .05, .46, .09, -.35) } }); k.one(() => { for (const x of [-1.05, -.12, .12, 1.05]) k.at(x, 1.74, -4.97, () => A.brick(k, .13, .16, .08)) }); return }
  k.one(() => { for (let i = 0; i < 3; i++) bar(0, 1.6 - i * .17, -4.78 + i * .03, 2.62, .05, .34, .5); for (const x of [-.44, .44]) k.at(x, 0, 0, () => A.prism(k, [[-4.5, 1.68], [-4.93, 1.68], [-4.95, 1.5], [-4.8, 1.18], [-4.5, 1.18]], { w: .06, b: 0 })) })
  k.mirror(() => k.at(1.34, 0, 0, () => A.prism(k, [[-4.3, 1.86], [-4.94, 1.74], [-4.98, 1.52], [-4.86, 1.2], [-4.6, 1.1], [-4.3, 1.2]], { w: .07, b: .02 })))
}
/** The 17 bolts that hold the nose to the flange under the front plate. They stand closer together in the middle than beside it. */
const flangeBolts = k => k.one(() => { for (const x of [0, .15, .29, .435, .63, .825, .985, 1.115, 1.24]) for (const s of x ? [1, -1] : [1]) k.at(s * x, .05, 0, () => k.lathe([[.045, 0], [.038, .045], [0, .05]], { n: 6 })) })
/** The air inlet in the roof between the drivers' hatches: a slot bent like a U, with its round end to the front. cover: the sheet-metal cover over it, open at the back of both sides. */
const airInlet = (k, cover) => {
  const D = (w, z0, z1) => { const P = []; for (let i = 0; i <= 10; i++) { const a = PI / 2 - i / 10 * PI; P.push([Math.sin(a) * w, z1 - w + Math.cos(a) * w]) } return [[w, z0], ...P, [-w, z0]] }
  if (!cover) { A.arc(k, [.25, .32], [0, .008], [-PI / 2, PI / 2], { m: 'ink', axis: 'y', n: 10 }); k.mirror(() => k.at(.285, .004, -.2, () => A.brick(k, .07, .012, .4, { m: 'ink' }))); return }
  k.at(0, 0, -.1, () => { k.plate(D(.36, -.38, .42), .1, { b: 0 }); k.mirror(() => k.at(.355, .055, -.24, () => A.brick(k, .03, .06, .26, { m: 'ink' }))); k.at(0, .1, 0, () => k.plate(D(.43, -.42, .48), .035, { b: 0 })) })
}
/** What the front of such a hull had until the summer of 1944, for bow47: its hooks further in, long strips before the periscopes, the slot of the air inlet open. */
export const EARLY47 = { rings: 1.84, splash: 'long', cover: false }
/** Puts fn on the front plate of 47 degrees: t from its upper (0) to its lower edge (1). */
export const front47 = (k, x, t, fn, up) => A.on(k, [x, 3.3 - t * 1.18, 2.78 + t * 1.28], [0, .735, .678], fn, up)
/**
 * What is on the front plate and on the roof before the turret: the flange, shackles, mudguards, lamps, hatches, the fan, the bow gun and the travel lock.
 * lamps, gun: how far they sit from the middle. rings: how far the hooks sit that lift the front; they moved out to the edge in the last months of 1944. splash: the strips before the drivers' periscopes, 'long' ones until the summer of 1944. cover: the sheet-metal cover over the air inlet between the hatches, from about July 1944 on; before, the slot lay open. horn: what stands beside the left lamp and where, [x, t, fn]; false: nothing. lock(k): another travel lock. guards: the curved mudguards, 'short': they end above the sprocket, as most photographs show them. boss: the raised field around the gun. shackles: the towing shackles on the nose.
 */
export function bow47(k, { lamps = 1.54, gun = .86, horn = [1.95, .74, siren], lock = travelLock, guards = 'short', boss: raised = true, shackles = true, rings = 2.03, splash = 'short', cover = true } = {}) {
  const front = (x, t, fn, up) => front47(k, x, t, fn, up)
  // the flange with its row of bolts, the towing shackles, the mudguards
  k.at(0, 2.16, 4.1, () => { k.box(2.7, .1, .2, { b: .02 }); flangeBolts(k) }, [.55, 0, 0])
  k.mirror(s => {
    if (shackles) A.on(k, [.86, 1.0, 4.58], [0, -.35, 1], () => { k.at(0, .05, .02, () => A.brick(k, .3, .14, .2)); k.at(0, .1, 0, () => A.shackle(k, { w: .22, l: .32 })) })
    if (guards) { const F = guards === 'short' ? [[2.13, 3.96], [2.11, 4.28], [2.04, 4.56], [1.92, 4.78]] : [[2.13, 3.96], [2.09, 4.4], [1.96, 4.72], [1.72, 4.93]]; for (let i = 0; i < 3; i++) sheet(k, [[1.36, ...F[i]], [2.2, ...F[i]], [2.2, ...F[i + 1]], [1.36, ...F[i + 1]]], .05) }
    // the headlamp and, on the left, the siren beside it, each under its guard; the hooks to lift the hull by
    front(lamps, .62, () => A.lampGuard(k, .5, .46, .5)); k.at(lamps, 2.55, 3.6, () => A.lamp(k, .15, { foot: .06, cover: false })); front(rings, .4, () => frontHook(k))
    if (s > 0 && horn) { const [x, t, fn] = horn; front(x, t, () => A.lampGuard(k, .42, .42, .44)); k.at(x, 3.2816 - t * 1.18, 2.7864 + t * 1.28, () => fn(k)) }
    // the drivers' hatches: large, turned a little outwards, a periscope in each, another one in the roof before each
    k.at(1.06, 3.3, 1.96, () => { k.plate(A.oblong(.98, .86, .3), .09, { b: .03 }); k.at(0, .08, 0, () => { k.plate(A.oblong(.84, .72, .26), .06, { b: .03 }); k.at(.0, .05, .1, () => A.periscope(k, { s: 1 })); k.at(.0, .05, -.22, () => A.handle(k)) }); k.at(.52, .1, 0, () => A.brick(k, .14, .12, .4)) }, [0, .16, 0])
    k.at(.34, 3.3, 2.52, () => A.periscope(k, { s: .85, turning: false })); { const [a, b] = splash === 'long' ? [.09, 1.07] : [.1, .6]; k.at((a + b) / 2, 3.325, 2.745, () => A.brick(k, b - a, .08, .05), [-.4, 0, 0]) }
  })
  // the air inlet between the hatches; the fan of the fighting room: only on the right
  k.at(0, 3.3, 1.86, () => airInlet(k, cover)); k.at(-1.8, 3.3, 1.55, () => A.mushroom(k, .26, .13))
  // the gun in the bow on the right, the travel lock of the main gun in the middle
  if (raised) front(-gun, .52, () => k.plate(A.oblong(.66, .8, .3, 3), .07, { b: .03 })); front(-gun, .5, () => k.at(0, raised ? .05 : 0, 0, () => A.ballMount(k, { r: raised ? .23 : .31, gun: raised ? .5 : .6, lean: .78 }))); front(0, .56, () => lock(k))
}
/** The front end of the towing cable on such a hull: its eye hangs in the left shackle on the nose, from there it runs up the front plate, between lamp and siren, to the roof. */
const cableFront47 = [[.84, .98, 4.84], [.86, 1.28, 4.8], [.92, 1.62, 4.77], [1.06, 1.96, 4.52], [1.3, 2.24, 4.12], ...[[1.56, .62], [1.68, .34], [1.78, .05]].map(([x, t]) => [x, 3.3 - t * 1.18 + .05, 2.78 + t * 1.28 + .05]), [1.86, 3.36, 2.3]]
/** The nose, the lights, the bow gun, the drivers' hatches, tools, the deck and the back of the M4A3. */
export function deck47(k, { late = false, bow } = {}) {
  const T = TOP47, D = (x, z, fn, turn) => T.put(k, x, z, fn, turn)
  bow47(k, bow)
  // the engine deck: a fixed plate below the bustle, two large doors of bars that run fore and aft, a plate behind them with the long tools across it
  D(0, -2.2, () => k.plate(rect(2.6, .56, .04), .04, { b: .015 })); D(0, -4.16, () => { k.plate(rect(2.6, .74, .04), .05, { b: .02 }); if (!late) { k.at(0, .05, .15, () => A.tool(k, 'bar', .95), [0, PI / 2, 0]); k.at(.1, .05, -.13, () => A.tool(k, 'sledge', 1.05), [0, -PI / 2, 0]) } })
  k.mirror(() => D(.655, -3.13, () => { k.at(0, 0, 0, () => A.louvre(k, 1.24, 1.27, { n: 11, cross: 2, rim: .1 }), [0, PI / 2, 0]); k.at(.1, .06, -.54, () => A.handle(k)); k.one(() => { for (const z of [-.4, .4]) k.at(.62, .06, z, () => A.brick(k, .2, .08, .16)) }) }))
  // on the shoulders: the caps of the tanks, eyes to lift the back by, the tail lights; tools on the right, the towing cable from the nose along the left
  k.mirror(() => { D(1.62, -2.12, () => fillerCap(k)); D(1.88, -3.98, () => A.liftEye(k, .18), PI / 2); D(1.92, -4.5, () => tailLamp(k)) })
  D(-1.98, -1.1, () => A.tool(k, 'bar', .85)); D(-1.96, -3.15, () => A.tool(k, 'shovel', .9)); D(-1.62, -3.2, () => A.tool(k, 'axe', .9))
  { const Y = (x, z) => [x, T.y(x, z) + .06, z]; A.cable(k, [...cableFront47, [1.95, 3.36, 1.5], Y(1.98, .4), Y(2.0, -.8), Y(1.98, -2.2), Y(1.94, -3.3)], { r: .045, step: 2 }) }
  // the back: the outlet of the exhaust, flaps behind the tracks, shackles and the hook for a trailer low down
  exhaustVanes(k, { grille: late })
  k.mirror(() => { A.on(k, [.86, 1.02, -4.06], [0, -.35, -1], () => { A.brick(k, .28, .18, .2, { foot: true }); k.at(0, .15, 0, () => A.shackle(k, { w: .22, l: .32 })) }); k.at(1.8, 0, 0, () => (late ? sheet(k, [[-.44, 2.03, -4.84], [.42, 2.03, -4.84], [.42, 1.46, -5.0], [-.44, 1.46, -5.0]], .05) : sheet(k, [[-.42, 2.34, -4.78], [.42, 2.34, -4.78], [.42, 1.62, -5.2], [-.42, 1.62, -5.2]], .05))) })
  A.on(k, [0, 1.02, -4.06], [0, -.35, -1], () => { A.brick(k, .3, .16, .26, { foot: true }); k.tube([[0, .12, .06], [0, .3, .06], [0, .34, -.04], [0, .26, -.12]], .05, { n: 6, step: 2 }) })
  if (!late) { T.back(k, 0, 2.6, () => A.tool(k, 'wrench', 1.1), [1, 0, 0]); return }
  // the last ones: a folded rack for the crew's rolls on the back plate, and boxes with the ice cleats of the track at its corners
  T.back(k, 0, 2.7, () => { k.at(0, .05, 0, () => k.box(2.5, .1, .46, { b: .02 })); k.mirror(() => k.at(1.28, .06, .06, () => A.brick(k, .08, .16, .5))) })
  k.mirror(() => T.back(k, 1.78, 2.28, () => { k.at(0, .02, 0, () => k.plate(rect(.72, .4), .05, { b: 0 })); k.one(() => { for (const x of [-.35, .35]) k.at(x, .1, 0, () => A.brick(k, .05, .2, .42)); k.at(0, .16, 0, () => A.brick(k, .7, .06, .07)) }); k.one(() => { for (const z of [-.11, .11]) k.at(0, .1, z, () => A.brick(k, .6, .1, .12, { m: 'frame' })) }) }))
}
/** Slices of the cast 75 mm turret: [y, front, half width, z of the widest place, half width of the bustle, its back]. It is widest at its foot. This is the later casting: the bustle stands clear of the deck and its roof is nearly level. */
export const CAST75 = [[.04, 1.46, 1.68, -.05, .74, -1.5], [.22, 1.42, 1.75, -.06, .94, -1.8], [.42, 1.37, 1.75, -.06, 1.02, -1.93], [.7, 1.26, 1.7, -.08, 1.03, -1.95], [.95, 1.1, 1.57, -.1, .99, -1.92], [1.08, .94, 1.4, -.14, .92, -1.83], [1.17, .74, 1.14, -.18, .78, -1.66], [1.24, .42, .74, -.24, .5, -1.2]]
/** The same turret as it was cast in 1942 and 1943: the bustle reaches down to the deck, and above it the roof slants. */
export const CAST75LOW = [[.03, 1.46, 1.72, -.05, .94, -1.77], [.3, 1.4, 1.75, -.06, .99, -1.8], [.6, 1.3, 1.71, -.08, .99, -1.8], [.82, 1.19, 1.63, -.1, .96, -1.77], [1.0, 1.04, 1.5, -.12, .87, -1.55], [1.12, .88, 1.29, -.16, .75, -1.34], [1.2, .68, 1.02, -.2, .6, -1.12], [1.25, .4, .7, -.24, .42, -.86]]
/** The turret itself, from such slices. hatch: where the ring of the commander sits, [x, y, z, r]: the casting swells out below it. */
export function turret75(k, cast = CAST75, hatch = [-.76, 1.18, -.45, .84]) {
  k.lathe([[1.5, -.02], [1.5, .1]], { n: 26, m: 'frame' })
  k.one(() => { A.shell(k, cast.map(row => A.slice(egg(row), row[0])), { soft: true }); if (hatch) k.at(...hatch.slice(0, 3), () => boss(k, 0, hatch[3])) })
}
const egg = ([, f, w, c, bw, b]) => {
  const half = []; for (let i = 0; i <= 5; i++) { const t = i / 5 * PI / 2; half.push([Math.sin(t) * w, c + Math.cos(t) * (f - c)]) }
  for (let i = 1; i <= 2; i++) { const t = i / 3 * PI / 2; half.push([lerp(w, bw, 1 - Math.cos(t)), c - Math.sin(t) * w * .72]) }
  half.push([bw, lerp(c, b, .82)], [bw * .84, b + .06], [bw * .4, b], [0, b]); return half
}
/** Where the wall of a turret made of such slices is, at height y and z: its half width. */
export const wallAt = (rows, y, z) => {
  const x = r => { const h = egg(r); for (let i = 0; i + 1 < h.length; i++) if (z <= h[i][1] && z >= h[i + 1][1] && h[i][1] - h[i + 1][1] > 1e-6) return lerp(h[i][0], h[i + 1][0], (h[i][1] - z) / (h[i][1] - h[i + 1][1])); return 0 }
  const i = Math.max(0, Math.min(rows.length - 2, rows.findIndex(r => r[0] > y) - 1)), a = rows[i], b = rows[i + 1]; return lerp(x(a), x(b), (y - a[0]) / (b[0] - a[0]))
}
/** How high the roof of such a turret is at x and z. */
export const roofAt = (rows, x, z) => { const a = rows[0][0], b = rows[rows.length - 1][0]; for (let i = 0; i <= 60; i++) { const y = lerp(b, a, i / 60); if (wallAt(rows, y, z) >= Math.abs(x) - 1e-6) return y } return a }
/** Puts fn on the roof of the turret, upright; dy: how much higher. */
const roofed = (k, rows, x, z, fn, rot, dy = 0) => k.at(x, roofAt(rows, x, z) + dy, z, fn, rot)
/** What the casting swells to under the ring of a hatch. */
const boss = (k, y, r) => k.lathe([[r + .05, y - .5], [r + .02, y - .1], [r - .02, y]], { n: 24, soft: true })
/** What every 75 mm turret has: periscopes, the fan, the eyes to lift it by, the port in its left wall, the lamp. */
function fitted(k, cast, { port = true, lamp = true, eyes = true, loader = [1.02, .34, -.12], gunner = [-.9, .72, .2, .1] } = {}) {
  roofed(k, cast, 0, .46, () => A.mushroom(k, .26, .15), undefined, -.03); roofed(k, cast, loader[0], loader[1], () => A.periscope(k, { s: 1.05 }), [.1, 0, loader[2]]); roofed(k, cast, gunner[0], gunner[1], () => { k.plate(A.oblong(.44, .26, .12), .05, { b: .015 }); A.periscope(k, { s: 1.05, turning: false }) }, [gunner[2], 0, gunner[3]])
  // the sight vane in front of the commander, the lamp to search with
  roofed(k, cast, -.42, .74, () => A.brick(k, .05, .2, .2, { foot: true, m: 'frame' })); if (lamp) roofed(k, cast, .14, -1.12, () => { k.lathe([[.06, 0], [.05, .1], [0, .1]], { n: 7 }); k.at(0, -.02, 0, () => lampLite(k, .14, .1)) })
  if (eyes) k.mirror(() => { A.on(k, [wallAt(cast, .9, .72) - .02, .9, .72], [1, .5, .6], () => A.liftEye(k, .13), [0, .4, 1]); A.on(k, [wallAt(cast, .56, -1.35) - .01, .56, -1.35], [1, 0, -.5], () => A.liftEye(k, .15), [0, 0, 1]) })
  if (port) A.on(k, [wallAt(cast, .6, -.78), .6, -.78], [1, .06, -.42], () => { k.plate(A.oblong(.5, .48, .1), .1, { b: .035 }); k.at(0, .09, .21, () => A.brick(k, .4, .1, .08)) })
}
/** The hatches of the 75 mm turret of 1944 and what hangs on it. */
export function fittings75(k, { army }) {
  const C = CAST75; k.at(-.76, 1.18, -.45, () => A.visionCupola(k, { r: .82 })); fitted(k, C); k.at(.74, 1.16, -.42, () => A.ovalHatch(k, { w: .64, l: .96 }), [0, .5, -.1])
  // the mouth of the smoke mortar at the left front of the roof, the foot of the aerial on the bustle
  roofed(k, C, 1.1, .78, () => { k.lathe([[.12, -.06], [.12, .07], [.075, .08]], { n: 10, hi: [1] }); k.lathe([[.075, .078], [0, .02]], { n: 8, m: 'ink' }) }, [.35, 0, -.25]); roofed(k, C, .62, -1.5, () => mastBase(k), undefined, -.03)
  // stowed on the bustle: a rolled sheet in its straps
  k.at(0, .46, -2.12, () => A.bedroll(k, 1.5, .19)); k.mirror(() => k.at(.4, .5, -2.02, () => A.brick(k, .07, .1, .3, { m: 'frame' })))
  // the stars, the heavy machine gun behind the hatches
  for (const x of [1, -1]) A.wrapMark(k, army, .42, (u, v) => [x * wallAt(C, .58 + v, .1 + u), .58 + v, .1 + u])
  k.at(-.05, 1.16, -1.28, () => A.browning(k, { h: .42 }))
}
/** The 75 mm gun M3 in its wide shield: a short, plain barrel. */
export function gun75(k) {
  A.shermanMantlet(k, { w: 2.16, h: .96 })
  let tip = 0; k.moving('recoil', [0, 0, .8], () => { A.barrel(k, [[.6, .185], [1.15, .175], [1.2, .155], [3.0, .122]]); tip = 3 })
  return { mouth: [[0, 0, tip]] }
}
// M4A3 (75 mm), 1944: smooth front plate at 47 degrees with two large hatches, a rounded cast nose, a high hull whose side falls to the back, three sprung bogies a side, a round cast turret and a short plain gun; olive with white stars.
models['us-sherman-m4a3-75'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  A.shermanGear(rig, { face: 'chevron' })
  rig.add('body', null, k => { hull47(k); deck47(k); k.mirror(() => A.on(k, [2.225, 2.72, .9], [1, 0, 0], () => k.at(0, .01, 0, () => mark(k, o.army, .44)))) })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turret75(k); fittings75(k, o) })
  rig.main = rig.add('main', g, k => gun75r(k))
  return { tur }
} }

// ---------------------------------------------------------------- the tall turret with the 76 mm gun
/** Slices of the 76 mm turret: [y, front, half width of its flat front, half width at its widest, z of that, half width of the bustle, its back]. The bustle hangs out over the engine and is cut away below. */
const CAST76 = [[.1, 1.64, 1.2, 1.7, -.05, .94, -1.4], [.2, 1.69, 1.24, 1.83, -.08, 1.14, -1.6], [.5, 1.64, 1.24, 1.87, -.1, 1.36, -2.08], [.84, 1.54, 1.2, 1.83, -.14, 1.44, -2.26], [1.12, 1.4, 1.13, 1.75, -.2, 1.4, -2.24], [1.27, 1.1, .98, 1.58, -.28, 1.26, -2.1], [1.36, .66, .7, 1.24, -.36, .94, -1.8]]
/** The plan of a turret with a flat front and a broad bustle, one side of it, from such a row. */
export const box76 = ([, f, fw, w, c, bw, b]) => {
  const half = [[0, f], [fw * .6, f], [fw * .9, f - .03], [fw, f - .13]]
  for (let i = 1; i <= 4; i++) { const t = i / 4 * PI / 2; half.push([lerp(fw, w, Math.sin(t)), lerp(f - .13, c, 1 - Math.cos(t) * (1 - i / 4 * .3))]) }
  for (let i = 1; i <= 2; i++) { const t = i / 3; half.push([lerp(w, bw, t * t * (3 - 2 * t)), lerp(c, b + .42, t)]) }
  half.push([bw, b + .42], [bw * .93, b + .16], [bw * .7, b + .02], [0, b]); return half
}
/** Half the width of a turret at height y and z: rows as above, plan = the function that draws one of them. */
export const sideAt = (rows, plan, y, z) => {
  const x = r => { const h = plan(r); for (let i = 0; i + 1 < h.length; i++) if (z <= h[i][1] && z >= h[i + 1][1] && h[i][1] - h[i + 1][1] > 1e-6) return lerp(h[i][0], h[i + 1][0], (h[i][1] - z) / (h[i][1] - h[i + 1][1])); return 0 }
  const i = Math.max(0, Math.min(rows.length - 2, rows.findIndex(r => r[0] > y) - 1)), a = rows[i], b = rows[i + 1]; return lerp(x(a), x(b), (y - a[0]) / (b[0] - a[0]))
}
/** The large cast turret of the 76 mm Shermans: a flat front, steep walls, a long bustle that is cut away below. */
export function turret76(k) {
  k.lathe([[1.5, -.02], [1.5, .11]], { n: 26, m: 'frame' })
  A.shell(k, CAST76.map(row => A.slice(box76(row), row[0])), { soft: true })
}
/** The socket on the back of a turret for the post of the heavy machine gun when it is stowed there: a bent arm with an upright tube. It stands out to -Z. */
const gunSocket = k => { k.at(0, -.04, -.05, () => A.brick(k, .15, .1, .2)); k.at(0, -.14, -.16, () => { k.lathe([[.085, 0], [.085, .18], [.1, .19], [.1, .25], [.055, .25]], { n: 10, hi: [3] }); k.lathe([[.056, .245], [0, .2]], { n: 8, m: 'ink' }) }) }
/** What the heavy machine gun lies on for the march, when it hangs on the post of the fan's hood: two arms that stand out behind the upper back wall, the left one with a fork for the barrel, the right one with two pads. */
const gunRests = (k, { at: [w, y, z] = [.88, 1.1, -2.06] } = {}) => {
  const arm = (x, turn, fn) => k.at(x, y, z, () => { A.prism(k, [[.1, .05], [-.68, .05], [-.68, .01], [-.6, -.06], [.1, -.06]], { w: .2, b: 0 }); k.at(0, .05, -.6, fn) }, [0, turn, 0])
  arm(w, -.35, () => { k.one(() => { for (const s of [1, -1]) k.tube([[s * .05, 0, .02], [s * .13, .15, -.03], [s * .1, .29, -.09]], .028, { n: 5, step: 2 }) }); k.at(0, .05, 0, () => A.brick(k, .2, .1, .05)) })
  arm(-w, .2, () => k.one(() => { for (const x of [.1, -.1]) k.at(x, .05, 0, () => A.brick(k, .1, .12, .1)) }))
}
/** Its hatches and what hangs on it. split: the loader has the large ring with two half lids (1944), else the small oval one. star: the size of the star on its sides, 0: none. vent: false for the very first ones, which had no fan at the back; mast: where the foot of the aerial sits. */
export function fittings76(k, { army, split = true, star = .42, mg = true, vent = true, mast = -.8 } = {}) {
  k.at(-.88, 1.28, -.42, () => A.visionCupola(k, { r: .83 })); split ? k.at(.86, 1.25, -.38, () => A.splitHatch(k, { r: .82 }), [0, .12, -.04]) : k.at(.8, 1.31, -.4, () => A.ovalHatch(k, { w: .62, l: .94 }), [0, .5, -.08])
  // periscopes, the sight vane, the mouth of the smoke mortar at the left front
  k.at(.72, 1.2, .82, () => A.periscope(k, { s: 1.05 }), [.26, 0, -.1]); k.at(-.92, 1.19, .8, () => { k.plate(A.oblong(.46, .27, .12), .05, { b: .015 }); A.periscope(k, { s: 1.05, turning: false }) }, [.26, 0, .1]); k.at(-.5, 1.24, .74, () => A.brick(k, .05, .2, .2, { foot: true, m: 'frame' }))
  k.at(1.06, 1.12, 1.0, () => { k.lathe([[.12, -.06], [.12, .07], [.075, .08]], { n: 10, hi: [1] }); k.lathe([[.075, .078], [0, .02]], { n: 8, m: 'ink' }) }, [.35, 0, -.25])
  // eyes to lift it by: two on the front corners, two at the back
  k.mirror(() => { A.on(k, [sideAt(CAST76, box76, .92, 1.0), .92, 1.0], [.9, .2, .5], () => A.liftEye(k, .13), [0, .3, 1]); A.on(k, [sideAt(CAST76, box76, .92, -1.62) - .02, .92, -1.62], [1, .1, -.3], () => A.liftEye(k, .15), [0, .3, 1]) })
  // the armoured hood of the fan at the back, the foot of the aerial, the post of the machine gun
  if (vent) { A.prism(k, [[-2.14, .42], [-2.44, .5], [-2.5, .62], [-2.5, .86], [-2.4, 1.0], [-2.14, 1.06]], { w: .56, b: .05 }); k.at(0, .48, -2.36, () => A.brick(k, .4, .05, .16, { m: 'ink' })); k.at(0, .9, -2.5, () => gunSocket(k)); gunRests(k) }
  k.at(mast, 1.22, -1.66, () => mastBase(k)); if (mg) k.at(.04, 1.3, -1.12, () => A.browning(k, { h: .58 }))
  // the port in the left wall
  { const x = sideAt(CAST76, box76, .66, -.86); A.on(k, [x, .66, -.86], [1, .06, -.2], () => { k.plate(A.oblong(.54, .56, .1), .09, { b: .035 }); k.at(0, .08, 0, () => k.plate(A.oblong(.4, .42, .08), .06, { b: .025 })); k.at(0, .1, .27, () => A.brick(k, .4, .1, .08)) }) }
  if (star) for (const x of [1, -1]) A.wrapMark(k, army, star, (u, v) => [x * sideAt(CAST76, box76, .6 + v, .24 + u), .6 + v, .24 + u])
}
/** The 76 mm gun M1 in its square shield, the sight on the right and the machine gun on the left. brake: the two-chambered one of late 1944 on, else only the ring on its thread. steps: another barrel, [z, r]... up to the brake. round: its shield as photographs show it, a flat front with rolled edges. bare: without the ring, for the first M1A1 guns. */
export function gun76(k, { brake = false, tip = 5.62, steps, round = false, bare = false } = {}) {
  if (round) {
    A.on(k, [0, .06, .04], [0, 0, 1], () => k.plate(A.oblong(2.2, 1.08, .22), .1, { b: .03 })); const P = [[.1, -.49], [.3, -.48], [.4, -.41], [.45, -.26], [.45, .26], [.4, .41], [.3, .48], [.1, .49]]
    skin(k, [[1.05, .3, .84], [1.03, .72, .91], [.96, .92, .97], [.84, 1, 1], [-.84, 1, 1], [-.96, .92, .97], [-1.03, .72, .91], [-1.05, .3, .84]].map(([x, q, h]) => P.map(([z, y]) => [x, .06 + y * h, .1 + (z - .1) * q])), { soft: true })
  } else A.on(k, [0, .06, .08], [0, 0, 1], () => { k.plate(A.oblong(2.16, 1.06, .2), .1, { b: .03 }); k.plate(A.oblong(2.04, .96, .2, 3), .36, { b: .1 }) })
  k.lathe([[.47, .38], [.42, .48], [.31, .6], [.27, .68], [.26, .86], [.2, .89]], { axis: 'z', n: 18, hi: [4] })
  const face = round ? .54 : .41; k.at(-.68, .24, face, () => { k.lathe([[.13, round ? -.04 : 0], [.12, .03], [.08, .035]], { axis: 'z', n: 12 }); k.lathe([[.085, .036], [0, .036]], { axis: 'z', n: 10, m: 'ink' }) }); k.at(.6, .1, face, () => { k.lathe([[.13, round ? -.04 : 0], [.11, .06], [.06, .07]], { axis: 'z', n: 12 }); k.lathe([[.045, .04], [.045, .24], [0, .24]], { axis: 'z', n: 7, m: 'frame' }) })
  k.mirror(() => { for (const y of [.42, -.3]) k.at(.9, y, round ? .5 : .4, () => k.lathe([[.05, 0], [0, .06]], { axis: 'z', n: 5 })); k.at(.7, .54, .3, () => A.liftEye(k, .1)) })
  k.moving('recoil', [0, 0, .8], () => { const s = steps ?? [[.8, .165], [1.4, .16], [1.46, .15], [tip - 1.4, .122], [tip - .3, .108]]; if (brake) { A.barrel(k, s, { open: false }); tip = A.brake(k, tip - .3, .108, { R: .21, l: .74 }) } else A.barrel(k, bare ? [...s, [tip, .105]] : [...s, [tip - .28, .13], [tip, .13]]) })
  return { mouth: [[0, 0, tip]] }
}
// M4A3(76)W, 1944, on the narrow track: the hull of the late M4A3 with the tall square-faced turret whose bustle hangs far out over the engine, and a long, bare gun that reaches well past the nose.
models['us-sherman-m4a3-76'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  A.shermanGear(rig, { face: 'steel' })
  rig.add('body', null, k => {
    hull47(k); deck47(k, { late: true, bow: { lock: k => tallLock(k), ...EARLY47 } }); k.mirror(() => A.on(k, [2.225, 2.72, .9], [1, 0, 0], () => k.at(0, .01, 0, () => mark(k, o.army, .44))))
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .56, 1.5])
  rig.add('turret', tur, k => { turret76(k); fittings76(k, { ...o, star: 0 }) })
  rig.main = rig.add('main', g, k => gun76(k))
  return { tur }
} }

// ---------------------------------------------------------------- the hulls of 1942 and 1943 with the steep front plate at 56 degrees
// small gear with few corners, for vehicles that carry a lot more
/** A headlamp on its foot, and the two bent bars that guard it. */
const lampLite = (k, r = .15, foot = .06) => { if (foot) k.at(0, foot / 2, 0, () => A.brick(k, .09, foot + .1, .12)); k.at(0, foot + r * .8, 0, () => { k.lathe([[0, -r * .95], [r * .7, -r * .6], [r, r * .1], [r, r * .5], [r * .84, r * .5]], { axis: 'z', n: 10, hi: [3] }); k.lathe([[r * .84, r * .47], [0, r * .54]], { axis: 'z', m: 'glass', n: 10 }) }) }
const guardLite = (k, w = .5, h = .46, l = .5) => { for (const s of [1, -1]) k.tube([[s * w / 2, 0, -l * .4], [s * w / 2, h * .85, -l * .3], [s * w * .42, h, 0], [s * w * .42, h * .6, l * .42], [s * w * .4, 0, l * .5]], .034, { n: 4, step: 2 }); k.tube([[-w * .42, h * .98, 0], [w * .42, h * .98, 0]], .03, { n: 4 }) }
const capLite = (k, r = .2, h = .13) => k.lathe([[r * .76, 0], [r * .76, h * .35], [r, h * .35], [r, h * .62], [r * .7, h], [0, h * 1.1]], { n: 12, hi: [3] })
const ovalLite = (k, w = .62, l = .92) => { k.plate(oval(w / 2 + .09, l / 2 + .09, 16), .06, { b: 0 }); k.at(0, .05, 0, () => k.plate(oval(w / 2, l / 2, 16), .1, { b: .04 })); k.at(w / 2 + .02, .1, 0, () => A.brick(k, .16, .14, .4)) }
/** How high the side of such a hull reaches at z. Its roof ends at z = 2.24; the front plate ends at y 2.1, z 4.02. */
export const edge56 = z => (z > .4 ? 3.3 : 3.3 - (.4 - z) * .138)
/** The top of such a hull (see roofOf). R: how much longer it is than the short one. */
export const top56 = (R = 0) => roofOf(edge56, .4, -4.46 - R, .58)
/** Puts fn on the front plate of 56 degrees: t from its upper (0) to its lower edge (1). */
export const front56 = (k, x, t, fn, up) => A.on(k, [x, 3.3 - t * 1.2, 2.24 + t * 1.78], [0, .829, .559], fn, up)
/** The profile of the nose over the gears: [z, y]. */
const NOSE = [[3.9, 2.12], [4.28, 2.08], [4.62, 1.96], [4.86, 1.74], [4.98, 1.42], [4.93, 1.1], [4.74, .86], [4.4, .73], [3.7, .74]]
/** The nose in one casting, with round ends. */
export function castNose(k, P = NOSE, c = [4.1, 1.42]) { skin(k, [[1.37, .8], [1.35, .9], [1.27, .97], [1.12, 1], [-1.12, 1], [-1.27, .97], [-1.35, .9], [-1.37, .8]].map(([x, q]) => P.map(([z, y]) => [x, lerp(c[1], y, q), lerp(c[0], z, q)])), { soft: true }) }
/** The nose of three castings, bolted together at two flanges, with the drum of the last gear at each end: the mark of most early Shermans. */
export function boltedNose(k, m = 'main') {
  skin(k, [1.02, -1.02].map(x => NOSE.map(([z, y]) => [x, y, z])), { soft: true, m }); const c = [4.1, 1.42], F = NOSE.map(([z, y]) => { const l = Math.hypot(z - c[0], y - c[1]); return [lerp(c[0], z, 1 + .075 / l), lerp(c[1], y, 1 + .075 / l)] })
  k.mirror(() => {
    k.at(0, 1.3, 4.36, () => k.lathe([[.6, .92], [.67, .98], [.67, 1.27], [.6, 1.36], [0, 1.38]], { axis: 'x', n: 20, soft: true, m }))
    k.at(.52, 0, 0, () => { A.prism(k, F, { w: .12, b: 0, m }); k.one(() => { for (let i = 1; i + 2 < F.length; i++) for (const t of [.5]) for (const s of [1, -1]) k.at(s * .06, lerp(F[i][1], F[i + 1][1], t) - (lerp(F[i][1], F[i + 1][1], t) - c[1]) * .06, lerp(F[i][0], F[i + 1][0], t) - (lerp(F[i][0], F[i + 1][0], t) - c[0]) * .06, () => k.lathe([[.045, 0], [0, s * .07]].sort((a, b) => a[1] - b[1]), { axis: 'x', n: 4 })) }) })
  })
}
/**
 * The welded hull with the steep front. long: the M4A4, .66 longer behind the turret (shermanGear then needs LONG). nose: 3 bolted castings or 1. hoods, what bulges out in front of the drivers:
 * 'smooth' (cast, no slit), 'slits' (the first ones, narrow, with a slit to look through), 'plated' (those behind a slanted extra plate).
 * Returns the extra plates on its sides, for signs on them: [{ side, z, id }].
 */
export function hull56(k, { long = 0, nose = 3, hoods = 'smooth', plates = true } = {}) {
  const R = long
  nose === 3 ? boltedNose(k) : castNose(k)
  k.one(() => { A.prism(k, [[2.24, 3.3], [4.02, 2.1], [3.6, 2.06], [-4.6 - R, 2.02], [-4.76 - R, 2.02], [-4.46 - R, edge56(-4.46 - R)], [.4, 3.3]], { w: 4.45, b: .055 }); top56(R).lid(k) })
  A.prism(k, [[4.0, 2.1], [4.0, .76], [-3.9 - R, .8], [-4.36 - R, 2.1]], { w: 2.72, b: 0 })
  // the bolted strip for the sand shields along the lower edge, the short mudguards
  shieldStrip(k, -.38 - R / 2, 8.7 + R); k.mirror(() => { const F = [[2.12, 3.94], [2.12, 4.34], [2.02, 4.66], [1.82, 4.9]]; for (let i = 0; i < 3; i++) sheet(k, [[1.36, ...F[i]], [2.2, ...F[i]], [2.2, ...F[i + 1]], [1.36, ...F[i + 1]]], .05) })
  for (const s of [1, -1]) k.at(s * .84, 0, 0, () => {
    if (hoods === 'smooth') A.prism(k, [[2.0, 3.35, .42], [2.92, 3.35, .35], [3.06, 3.25, .37], [3.22, 2.74, .46], [3.32, 2.57, .5], [2.3, 3.0, .54]], { b: .08 })
    else { A.prism(k, [[2.0, 3.35, .38], [2.9, 3.35, .34], [3.06, 3.24, .34], [3.22, 2.7, .37], [3.32, 2.56, .4], [2.3, 3.0, .4]], { b: .05 }); hoods === 'plated' ? A.prism(k, [[2.84, 3.37], [2.98, 3.37], [3.58, 2.44], [3.44, 2.4], [2.7, 2.95]], { w: .86, b: .04 }) : A.on(k, [0, 3.0, 3.18], [0, .2, 1], () => { k.plate(A.oblong(.46, .3, .06), .08, { b: .03 }); k.at(0, .085, .02, () => A.brick(k, .32, .02, .06, { m: 'ink' })) }) }
  })
  // extra plates over the rounds in the sides: one on the left, two on the right
  const on = []; if (plates) for (const [x, z, l] of [[1, 1.28, 1.42], [-1, 1.8, 1.36], [-1, -.98 - R * .1, 1.42]]) A.on(k, [x * 2.225, 2.66, z], [x, 0, 0], () => { k.plate(A.oblong(l, .9, .1), .07, { b: .025 }); on.push({ side: x, z, id: k.piece }) })
  return on
}
/** What shermanGear needs for the long hull of the M4A4: the front stays, the rest moves back. */
export const LONG = { long: .33, z: -.33 }
/**
 * What is on such a hull: lights, bow gun, hatches, tools, the engine deck and the back. engine: 'a4' (the long one with five motors), 'm4' (radial), 'a3' (V8, two large grilles). gun: the machine gun in the bow, false: its hole is plated over.
 * tracks: spare links on the front plate, as [x, t, how many]. vent: the round foot for an aerial at the right of the front plate. back: the short mudguards behind the tracks.
 */
export function deck56(k, { long = 0, engine = long ? 'a4' : 'm4', gun = true, tracks, face = 'chevron', tools = true, lights = true, vent = true, back = true } = {}) {
  const R = long, T = top56(R), D = (x, z, fn, turn) => T.put(k, x, z, fn, turn), front = (x, t, fn, up) => front56(k, x, t, fn, up)
  // the flange with its bolts, the shackles, the lights under their guards, the hooks to lift the hull by
  k.at(0, 2.13, 4.07, () => { k.box(2.7, .1, .2, { b: .02 }); flangeBolts(k) }, [.55, 0, 0])
  k.mirror(() => {
    k.at(.86, 0, 0, () => { A.prism(k, [[4.7, 1.22], [5.06, 1.1], [5.06, .96], [4.7, .86]], { w: .12, b: 0 }); k.at(0, 1.03, 4.98, () => A.shackle(k, { w: .22, l: .34, r: .055 }), [-1.35, 0, 0]) })
    if (lights) { front(1.66, .6, () => guardLite(k)); k.at(1.66, 2.6, 3.32, () => lampLite(k)) }
    front(1.99, .52, () => frontHook(k))
    // the small oval hatches, turned outwards, with a periscope in each
    k.at(.88, 3.35, 2.02, () => { ovalLite(k); k.at(0, .15, .16, () => A.periscope(k, { s: .95 })) }, [0, .5, 0]); k.at(1.82, 3.3, 1.55, () => capLite(k, .27, .15))
  })
  if (lights) front(1.97, .86, () => k.at(0, .04, .06, () => siren(k), [1.0, 0, 0]))
  if (vent) k.at(-1.7, 2.9, 2.56, () => { k.lathe([[.36, -.1], [.35, .1], [.31, .17], [.26, .18]], { n: 18, hi: [1] }); k.lathe([[.26, .14], [.12, .2], [0, .21]], { n: 14, m: 'frame' }) }, [.12, 0, 0])
  if (gun) front(-.92, .66, () => A.ballMount(k, { r: .31, gun: .62, lean: .93 })); else front(-.9, .68, () => k.loft([{ y: 0, p: rect(.72, .56) }, { y: .04, p: rect(.72, .56) }, { y: .15, p: rect(.44, .3), hi: true }], {}))
  if (tracks) front(tracks[0], tracks[1], () => A.spareTrack(k, tracks[2], A.blockLink({ face }), .68, .25, { along: 'z' }))
  // the engine deck
  if (engine === 'a4') {
    // bars across the opening for the air, the raised cover with the cap of the radiator, and one great lid over the five motors with its hinges and grips
    D(0, -2.2, () => A.louvre(k, 2.3, .52, { n: 5, cross: 1, rim: .08 })); D(0, -2.86, () => k.plate(rect(2.62, .78, .04), .04, { b: .015 }))
    k.at(0, 0, 0, () => { const y = T.y(0, -2.75); k.one(() => A.prism(k, [[-2.46, y + .06, .86], [-2.52, y + .25, .74], [-2.9, y + .2, .74], [-3.02, y - .02, .86]], { b: .05 })); k.at(0, y + .22, -2.71, () => k.lathe([[.2, 0], [.2, .07], [.14, .1], [0, .11]], { n: 14, hi: [1] }), [-.12, 0, 0]) })
    D(0, -3.42 - R * .78, () => { k.plate(rect(2.62, .92 + R * .92, .05), .055, { b: .02 }); k.mirror(() => { k.at(.95, .05, .3, () => A.handle(k, .3, .1)); k.at(.95, .05, -.52, () => A.handle(k, .3, .1)); k.at(1.18, .056, -.6, () => k.lathe([[.06, 0], [0, .004]], { n: 8, m: 'ink' })) }) }); k.mirror(() => D(.8, -3.27, () => { k.one(() => { for (const x of [-.14, .14]) k.at(x, .06, 0, () => A.brick(k, .12, .09, .24)) }); k.at(-.24, .07, -.02, () => k.rod(.045, .48, { axis: 'x', n: 6 })) }))
  } else if (engine === 'm4') {
    // the armoured mouth for the air behind the turret, then two doors that meet in the middle
    { const y = T.y(0, -2.2); k.at(0, 0, 0, () => A.prism(k, [[-1.96, y - .02], [-2.02, y + .24], [-2.6, y + .16], [-2.7, y - .08]], { w: 2.1, b: .04 })); k.one(() => { for (const z of [-2.12, -2.3, -2.48]) k.at(0, y + .22 - (-2.05 - z) * .13, z, () => A.brick(k, 1.8, .03, .08, { m: 'ink' }), [-.13, 0, 0]) }) }
    k.mirror(() => { D(.62, -3.42, () => { k.plate(rect(1.2, 1.3, .05), .05, { b: .02 }); k.at(-.4, .05, .4, () => A.handle(k)); k.at(-.4, .05, -.4, () => A.handle(k)); k.one(() => { for (const z of [-.42, .42]) k.at(.6, .06, z, () => A.brick(k, .22, .08, .16)) }) }) })
  } else k.mirror(() => { D(.655, -3.0, () => { k.at(0, 0, 0, () => A.louvre(k, 1.24, 1.27, { n: 11, cross: 2, rim: .1 }), [0, PI / 2, 0]); k.at(.1, .06, -.54, () => A.handle(k)) }); D(0, -3.95, () => k.plate(rect(2.6, .5, .04), .05, { b: .02 })) })
  // on the shoulders: the caps of the tanks, the armoured domes over the cleats and the tail lights at the corners, eyes, tools and the cable from the nose along the left
  k.mirror(() => { D(1.62, -2.12, () => fillerCap(k)); D(1.72, -3.92 - R, () => { k.lathe([[.29, 0], [.27, .13], [.18, .22], [0, .24]], { n: 14, soft: true }) }); D(1.97, -4.26 - R, () => tailLamp(k)); D(1.86, -3.4 - R, () => A.liftEye(k, .17), PI / 2) })
  if (tools) {
    D(-1.98, -1.1, () => A.tool(k, 'bar', .85)); D(-2.0, -2.75 - R, () => A.tool(k, 'shovel', .85)); D(-1.6, -2.75 - R, () => A.tool(k, 'axe', .85))
    const P = (x, t) => [x, 3.3 - t * 1.2 + .06, 2.24 + t * 1.78 + .04], Y = (x, z) => [x, T.y(x, z) + .06, z]; A.cable(k, [P(.66, .9), P(1.1, .74), P(1.36, .48), P(1.42, .14), [1.5, 3.37, 1.6], [1.72, 3.36, .9], Y(1.95, 0), Y(1.98, -1.2), Y(1.95, -2.3), Y(1.92, -2.9 - R)], { r: .045, step: 2 })
  }
  // the back: shackles low down; the M4A4 has two doors there, bolted to a strap, the M4 its exhaust pipes below the overhang
  const z = -4.3 - R; k.mirror(() => { A.on(k, [.82, 1.1, z + .24], [0, -.35, -1], () => { A.brick(k, .26, .18, .2, { foot: true }); k.at(0, .15, 0, () => A.shackle(k, { w: .22, l: .32 })) }); if (engine === 'm4') k.at(.5, 1.74, z - .02, () => k.lathe([[.12, -.12], [.12, -.36], [.15, -.36], [.15, 0], [0, 0]], { axis: 'z', n: 10, m: 'frame' })); A.on(k, [.36, 1.45, z + .1], [0, -.35, -1], () => { k.plate(rect(.68, .86, .04), .05, { b: .02 }); k.at(.36, .06, .24, () => A.brick(k, .2, .08, .14)); k.at(.36, .06, -.24, () => A.brick(k, .2, .08, .14)) }) }); A.on(k, [0, 1.4, z + .11], [0, -.35, -1], () => k.at(0, .06, 0, () => A.brick(k, .13, .07, 1.0)))
  if (back) k.mirror(() => sheet(k, [[1.36, 2.1, z - .44], [2.22, 2.1, z - .44], [2.24, 1.98, z - .68], [1.36, 1.98, z - .68]], .05))
}

// ---------------------------------------------------------------- the British ones
/** The dark olive green of British vehicles from 1944 on. */
const SCC15 = { main: '#565c3c', frame: '#3f4234', metal: '#837f70' }
export const BRITISH = { ...OLIVE, ...SCC15 }
/** White figures from a stencil, h high, on a surface with +Z up: a T and figures. on: the id of the plate below, so that no line is drawn around them. */
export function census(k, text, h = .3, { m = 'accent', on } = {}) {
  const S = { T: '04-24 14-10', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-22-20-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22' }, u = h / 4, w = h * .16, step = 3.1 * u, all = [...text], way = k.m.determinant() < 0 ? -1 : 1
  painted(k, on, () => k.one(() => { A.begin(k, m); all.forEach((c, i) => { const x0 = (all.length * step / 2 - i * step - u * .45); for (const l of (S[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .012, z]), [0, 1, 0]) } } }) }))
}
/** The box that British crews carried on the back plate of the hull. It hangs at z, the place of the upper edge. */
export function sternBox(k, z) { A.prism(k, [[z + .24, 2.82], [z - .36, 2.8], [z - .54, 2.46], [z - .52, 2.4], [z - .12, 2.04], [z + .02, 2.1]], { w: 2.9, b: .04 }); A.prism(k, [[z + .22, 2.9], [z - .4, 2.88], [z - .43, 2.76], [z + .22, 2.8]], { w: 2.98, b: .02 }); k.one(() => { for (const x of [-.8, .8]) k.at(x, 2.72, z - .44, () => A.brick(k, .1, .24, .06, { m: 'frame' })) }) }
/** The mudguards that hang behind the tracks. z: the back of the hull. */
export const sternFlaps = (k, z) => k.mirror(() => sheet(k, [[1.38, 2.04, z], [2.22, 2.04, z], [2.18, 1.4, z - .24], [1.42, 1.4, z - .24]], .05))
/** A turret plate that follows the round wall of the 75 mm turret: side 1 or -1, z from and to, y from and to, h thick. */
export function cheekPlate(k, side, [z0, z1], [y0, y1], h = .08, cast = CAST75LOW) {
  const N = 5, Y = [0, .33, .66, .97].map(t => lerp(y0, y1, t)), at = (i, y, d) => { const z = lerp(z0, z1, i / N) - (y - y0) * .2; return [side * (wallAt(cast, y, z) + d), y, z] }
  skin(k, Array.from({ length: N + 1 }, (_, i) => [at(i, y0, -.05), ...Y.map((y, j) => at(i, y, h + (j ? .015 : .05))), at(i, y1, h * .5), at(i, y1, -.05)]), { hi: [4] })
}
// ---------------------------------------------------------------- the Firefly
/**
 * What is on the 75 mm turret of 1942 and 1943: the ring with two half lids for the commander and, when there is one, the hatch of the loader: 'oval', 'square' (British) or false. cheek: the extra plate on the right. mg: the heavy machine gun. star: how large on the sides, starZ: where.
 */
export function fittingsEarly(k, { army, loader = false, cheek = true, mg = false, star = .4, starZ = .2, aerials = true, cast = CAST75LOW } = {}) {
  k.at(-.78, 1.15, -.46, () => A.splitHatch(k, { r: .84 })); fitted(k, cast); if (loader === 'oval') k.at(.76, 1.14, -.3, () => ovalLite(k, .64, .94), [0, .5, -.12])
  if (loader === 'square') k.at(.82, 1.13, -.42, () => { k.plate(A.oblong(.84, .98, .1), .06, { b: .02 }); k.at(0, .05, 0, () => k.plate(A.oblong(.7, .84, .08), .08, { b: .03 })); k.at(.32, .1, 0, () => A.brick(k, .14, .12, .6)); k.at(-.12, .13, -.2, () => A.handle(k)) }, [0, .1, -.15])
  // the blade to aim the turret by
  k.at(-1.0, 1.0, .58, () => A.prism(k, [[-.12, 0], [.12, 0], [.05, .44], [-.05, .44]], { w: .05, b: 0, m: 'frame' }))
  if (aerials) { const y = roofAt(cast, .66, -1.36); k.at(.66, 0, -1.36, () => boss(k, y + .06, .19)); k.at(.66, y + .05, -1.36, () => mastBase(k)) } if (mg) k.at(0, 1.16, -1.16, () => A.browning(k, { h: .42 }))
  if (cheek) cheekPlate(k, -1, [1.0, -.12], [.1, .84])
  if (star) { A.wrapMark(k, army, star, (u, v) => [wallAt(cast, .56 + v, starZ + u), .56 + v, starZ + u]); if (!cheek) A.wrapMark(k, army, star, (u, v) => [-wallAt(cast, .56 + v, starZ + u), .56 + v, starZ + u]) }
}
/** The turret of 1942 and 1943 with the swelling below the ring of its commander. */
export const turretLow = k => turret75(k, CAST75LOW, [-.78, 1.15, -.46, .86])
/** The 75 mm gun with its sight on the right, where the gunner sits, and the machine gun on the left. */
export function gun75r(k) { let g; k.at(0, 0, 0, () => { g = gun75(k) }, [0, 0, 0], [-1, 1, 1]); return g }
/** The turret of the Firefly: that of the 75 mm Sherman with a square hatch for the loader, a box for the radio on the bustle and no machine gun on the roof. */
export function fittingsFirefly(k, { army }) {
  fittingsEarly(k, { army, loader: 'square', star: .38, aerials: false })
  A.prism(k, [[-1.6, .13], [-2.98, .15], [-3.0, .2], [-3.0, .8], [-2.94, .86], [-1.6, .86]], { w: 1.94, b: .05 }); k.at(0, .845, -2.4, () => k.plate(rect(1.84, 1.1, .05), .05, { b: .02 })); k.one(() => { for (const x of [-.6, .6]) k.at(x, .74, -3.0, () => A.brick(k, .16, .2, .05, { m: 'frame' })) })
  for (const [x, z] of [[.68, -2.12], [-.68, -2.12]]) k.at(x, .88, z, () => mastBase(k))
}
/** The brake of the 17-pounder: a collar and a rounded ball with two round openings on each side. Returns where it ends. */
export function brake17(k, z, r) {
  const R = .19, L = (p, o) => k.lathe(p.map(([a, b]) => [a, z + b]), { axis: 'z', n: 18, ...o })
  L([[r, 0], [r * 1.42, .02], [r * 1.42, .15], [r * 1.15, .18]], { hi: [0, 2] }); L([[r * 1.1, .15], [R * .74, .2], [R * .95, .29], [R, .37], [R, .54], [R * .93, .61], [R * .74, .66], [.082, .66]], { soft: true }); L([[.082, .658], [.075, .5], [0, .5]], { m: 'ink', n: 10 })
  for (const s of [1, -1]) for (const q of [.34, .52]) k.at(0, 0, z + q, () => { const p = v => (s > 0 ? v : v.map(([a, b]) => [a, -b]).reverse()); k.lathe(p([[.092, R * .86], [.092, R * 1.03], [.072, R * 1.05]]), { axis: 'x', n: 12 }); k.lathe(p([[.074, R * 1.045], [0, R * 1.045]]), { axis: 'x', n: 10, m: 'ink' }) })
  return z + .66
}
/** The 17-pounder in its rounded shield: thin and very long, with a ball-shaped brake. pale: the front half painted pale below with a wavy edge, to look short. */
export function gun17(k, { pale = true, tip = 6.2 } = {}) {
  const P = [[-.16, -.39], [.22, -.4], [.42, -.3], [.53, -.1], [.53, .1], [.42, .3], [.22, .4], [-.16, .39]]
  skin(k, [[1.05, .82], [1.03, .92], [.95, 1], [-.95, 1], [-1.03, .92], [-1.05, .82]].map(([x, q]) => P.map(([z, y]) => [x, y * q, z * q])), { soft: true })
  k.lathe([[.32, .5], [.31, .58], [.25, .62], [.21, .63]], { axis: 'z', n: 18, hi: [1] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.at(Math.cos(a) * .36, Math.sin(a) * .36, .48, () => k.lathe([[.06, 0], [.05, .07], [0, .08]], { axis: 'z', n: 6 })) } })
  k.at(-.66, .14, .53, () => { k.lathe([[.1, -.03], [.09, .03], [.065, .035]], { axis: 'z', n: 12 }); k.lathe([[.065, .034], [0, .034]], { axis: 'z', n: 10, m: 'ink' }) }); k.at(.62, .08, .5, () => { k.lathe([[.1, 0], [.09, .06], [.05, .07]], { axis: 'z', n: 10 }); k.lathe([[.045, .04], [.045, .24], [0, .24]], { axis: 'z', n: 7, m: 'frame' }) }); k.mirror(() => k.at(.72, .37, .06, () => A.liftEye(k, .1)))
  let end = tip; k.moving('recoil', [0, 0, .8], () => {
    const R = z => lerp(.162, .1, (z - .8) / (tip - 1.4)), z1 = tip - .66; A.barrel(k, [[.6, .172], [1.0, .162], [2.6, R(2.6)], [z1 - .2, R(z1)], [z1, R(z1)]], { open: false, n: 16 }); const tube = k.piece; end = brake17(k, z1, .1)
    if (pale) { const z0 = 3.0, n = 44; painted(k, tube, () => { A.begin(k, 'accent'); const p = (z, a) => { const r = R(z) + .012; return [Math.sin(a) * r, -Math.cos(a) * r, z] }, w = i => 1.62 + .3 * Math.sin(i / n * PI * 11), q = 8; for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { const za = lerp(z0, z1 - .06, i / n), zb = lerp(z0, z1 - .06, (i + 1) / n), t = u => (u / q * 2 - 1), a = t(j), b = t(j + 1), N = x => [Math.sin(x), -Math.cos(x), 0], C = [a * w(i), b * w(i), b * w(i + 1), a * w(i + 1)]; k.quad(p(za, C[0]), p(za, C[1]), p(zb, C[2]), p(zb, C[3]), C.map(N)) } }) }
  })
  return { mouth: [[0, 0, end]] }
}
// Sherman VC Firefly, 1944: the long hull of the M4A4 with gaps between its bogies, a bolted nose in three parts, the round turret with a square box on its back, and the very long thin 17-pounder with a ball for a muzzle brake, painted pale below; no gun in the bow.
models['uk-sherman-firefly'] = { family: 'us-sherman', real: true, paint: BRITISH, paints: { ca: { main: '#5a6340' } }, build(rig, u) {
  const o = { army: u.army }, L = .66
  A.shermanGear(rig, { ...LONG, face: 'steel' })
  rig.add('body', null, k => {
    const on = hull56(k, { long: L, hoods: 'plated' }); deck56(k, { long: L, gun: false, face: 'steel', tracks: [.02, .62, 3], back: false }); sternBox(k, -5.14); sternFlaps(k, -5.4); top56(L).put(k, 0, -4.55, () => k.at(0, .05, 0, () => travelLock(k)))
    for (const { side, z, id } of on) A.on(k, [side * 2.225, 2.68, z], [side, 0, 0], () => k.at(0, .072, 0, () => (z > 0 ? census(k, 'T232568', .23, { on: id }) : mark(k, o.army, .38)))); A.on(k, [2.225, 2.62, -1.05], [1, 0, 0], () => mark(k, o.army, .38))
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turretLow(k); fittingsFirefly(k, o) })
  rig.main = rig.add('main', g, k => gun17(k))
  return { tur }
} }

// ---------------------------------------------------------------- those that carry a lot more
/** One bogie with its upright spring, as armour.js draws it, but only what is seen from outside. The axles are at y = 0. */
export function springBogieLite(k) {
  for (const d of [1, -1]) {
    A.prism(k, [[d * .1, .3], [d * .1, .08], [d * .6, -.1], [d * .8, -.11], [d * .86, .02], [d * .78, .12], [d * .6, .12]], { w: .72, b: 0 }); k.at(0, .27, d * .4, () => A.brick(k, .62, .13, .36), [d * .26, 0, 0])
    k.at(.34, 0, d * .743, () => k.lathe([[.095, 0], [.095, .05], [.05, .1], [0, .1]], { axis: 'x', n: 7 }))
    k.at(d * .22, 0, 0, () => A.prism(k, [[-.36, .96], [-.4, .7], [-.72, .9], [-.8, 1.0], [-.72, 1.04]], { w: .08, b: 0 }))
  }
  A.prism(k, [[-.42, .94], [.42, .94], [.42, .64], [.3, .56], [.2, .06], [-.2, .06], [-.3, .56], [-.42, .64]], { w: .74, b: .03 })
  k.one(() => { for (const z of [-.24, 0, .24]) k.at(.38, .5, z * .9, () => A.brick(k, .1, .78, .1), [z * -.42, 0, 0]) }); k.at(.36, .1, 0, () => A.brick(k, .12, .16, .4)); k.at(0, .93, 0, () => A.prism(k, [[-.36, 0], [.36, 0], [.24, .16], [-.12, .18]], { w: .3, b: 0 }))
}
/** The gear of shermanGear with fewer corners on its wheels, for a vehicle with a flail, rockets or a trailer. */
export const lightGear = (rig, { z = 0, long = 0, face = 'chevron' } = {}) => {
  const c = [2.71 + long, .285, -2.15 - long].map(q => q + z), at = c.flatMap(q => [q + .725, q - .725]), r = .432, y = .59, lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link: A.blockLink({ face }), sag: .014,
    road: [{ at, y, r, look: k => { lx(k, [[r - .1, -.19], [r, -.19], [r, .17], [r - .03, .19], [r - .1, .19]], { m: 'rubber' }); lx(k, [[r - .1, .18], [r * .62, .08], [r * .32, .05], [r * .28, .13], [0, .14]], { hi: [0] }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.1, 0, 0, () => k.at(0, r * .5, 0, () => A.brick(k, .05, r * .4, .06)), [i / 5 * PI * 2, 0, 0]) }); lx(k, [[0, -.18], [r - .1, -.18]], { n: 10 }) } }],
    sprocket: { at: [4.27 + long + z, 1.34], r: .5, look: k => { for (const x of [.26, -.26]) lx(k, [[0, x - .035], [.44, x - .035], [.44, x + .035], [.2, x + .035]], { n: 13 }); k.one(() => { for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2; k.at(.26, Math.cos(t) * .42, Math.sin(t) * .42, () => k.loft([{ y: -.03, p: rect(.07, .21) }, { y: .14, p: rect(.06, .08) }], { low: false }), [t, 0, 0]) } }); lx(k, [[.3, -.3], [.3, .3], [.26, .36], [.12, .37], [.1, .32], [0, .32]], { hi: [1] }); A.studs(k, 9, .2, .36, .035) } },
    idler: { at: [-4.13 - long + z, 1.3], r: .47, look: k => A.spoked(k, .47, { x: [-.16, .16], rim: .08, spokes: 6, arm: .08, hub: .34, bolts: 0, dome: .1, n: 14 }) },
    rollers: { at: c.map(q => [q - .76, 1.56]), r: .18, look: k => lx(k, [[0, -.18], [.18, -.18], [.18, .18], [.11, .14], [.05, .2], [0, .2]], { n: 10, hi: [1] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => springBogieLite(k)); k.at(-.36, 1.3, -4.13 - long + z, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}
// ---------------------------------------------------------------- the Crab
/** One ring of a chain, long and open, lying in the plane of X and Y; edge: it lies in the plane of Z and Y. h: half its length. */
const ring = (k, w, h, t, edge) => { const O = [[0, h], [w, h * .52], [w, -h * .52], [0, -h], [-w, -h * .52], [-w, h * .52]], q = w - t * 1.7, I = [[0, h - t * 2], [q, h * .4], [q, -h * .4], [0, -h + t * 2], [-q, -h * .4], [-q, h * .4]], P = ([a, y], c) => (edge ? [c, y, -a] : [a, y, c]); for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; k.quad(P(O[j], 0), P(O[i], 0), P(I[i], t), P(I[j], t)); k.quad(P(O[i], 0), P(O[j], 0), P(I[j], -t), P(I[i], -t)) } }
/** One flail: a chain l long that lies over the drum (radius r, axis X) from its lug at the angle a (0 is up, plus is to the front) and then hangs down, with a ball at its end. */
export function flailChain(k, x, a, l, { r = .43, sway = 0 } = {}) {
  const s = Math.sin(a) < 0 ? -1 : 1, b = Math.abs(a), over = Math.max(0, PI / 2 - b) * r, y0 = Math.cos(a) * r, z0 = Math.sin(a) * r, n = Math.round((l - .1) / .26), h = (l - .1) / n
  const at = d => { if (d < over) { const c = b + d / r; return [Math.cos(c) * r, s * Math.sin(c) * r, s * c - (s > 0 ? PI : -PI)] } const e = d - over; return [Math.min(y0, 0) - e, (over ? s * r : z0) + e * sway, -sway] }
  A.begin(k, 'metal'); for (let i = 0; i < n; i++) { const [y, z, t] = at((i + .5) * h); k.at(x, y, z, () => ring(k, .062, h * .64, .024, i % 2), i * h < over ? [t + PI / 2, 0, 0] : [t, 0, 0]) }
  const [y, z] = at(l); k.at(x, y, z, () => k.lathe([[0, -.08], [.06, -.065], [.085, 0], [.055, .07], [0, .12]], { n: 6, m: 'frame' }))
}
/** A disc that cuts wire: a flat plate with eight sharp corners and hollow edges between them, two rings of bolts, the hub outside. side: which way its hub looks along X. */
function cutter(k, side, hub = true) {
  const R = [.66, .595, .57, .595], P = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * PI * 2; return [Math.cos(a) * R[i % 4], Math.sin(a) * R[i % 4]] })
  A.begin(k, 'main'); P.forEach((p, i) => { const q = P[(i + 1) % 32]; for (const f of [1, -1]) { const [u, v] = f > 0 ? [p, q] : [q, p]; k.tri([f * .03, 0, 0], [f * .03, ...u], [f * .03, ...v]) } k.quad([.03, ...p], [-.03, ...p], [-.03, ...q], [.03, ...q]) })
  const lx = (q, o) => k.lathe(side > 0 ? q : q.map(([r, x]) => [r, -x]).reverse(), { axis: 'x', n: 18, ...o })
  lx([[.5, .025], [.5, .04], [.475, .04], [.475, .025]].reverse(), { n: 24 }); if (hub) { lx([[.29, .03], [.29, .1], [.2, .12], [.17, .24], [.11, .27], [0, .27]], { hi: [1, 3] }) }
  k.one(() => { for (const [n, r, o] of [[16, .535, .1], [10, .4, 0], [6, .145, 0]]) for (let i = 0; i < n; i++) { const c = (i + o) / n * PI * 2; k.at(side * (r < .2 ? .25 : .03), Math.cos(c) * r, Math.sin(c) * r, () => lx([[.026, 0], [0, .035]], { n: 5 })) } })
}
/** The sign of the 79th Armoured Division on a flat piece: a yellow triangle on its point with a black bull's head. s: its width. */
function bull(k, on, s) {
  const poly = (m, y, P) => { A.begin(k, m); const Q = P.map(([x, z]) => [x * s, y, z * s]); for (let i = 1; i + 1 < Q.length; i++) k.tri(Q[0], Q[i + 1], Q[i], [0, 1, 0]) }
  painted(k, on, () => k.one(() => {
    poly('ink', .006, [[-.5, .42], [.5, .42], [0, -.46]].reverse()); poly('glow', .01, [[-.42, .375], [.42, .375], [0, -.36]].reverse())
    for (const P of [[[-.1, .22], [.1, .22], [.11, .04], [-.11, .04]], [[-.11, .04], [.11, .04], [.06, -.15], [-.06, -.15]], [[.08, .2], [.2, .24], [.27, .34], [.22, .16], [.09, .12]], [[-.08, .2], [-.09, .12], [-.22, .16], [-.27, .34], [-.2, .24]]]) poly('ink', .014, P.reverse())
    for (const x of [.055, -.055]) poly('accent', .018, [[x - .03, .13], [x + .03, .13], [x + .02, .08], [x - .02, .08]].reverse()); poly('accent', .018, [[-.05, -.07], [.05, -.07], [.035, -.12], [-.035, -.12]].reverse())
  }))
}
/** The whole flail of the Crab II, held up for the march: two girders on their pivots, the left one with its counterweight at the back, the drum with 43 chains and two wire cutters, the drive on the right and the shield against the blast. sign: the red square with the number of the regiment (paint.trim is red then). */
export function flail(k, { lift = .19, sign } = {}) {
  const tilt = fn => k.at(0, 2.3, 4.2, fn, [-lift, 0, 0]), D = 4.15, bar = (k, a, b, w, t) => A.prism(k, (([z0, y0], [z1, y1]) => { const l = Math.hypot(z1 - z0, y1 - y0), e = [-(y1 - y0) / l * t / 2, (z1 - z0) / l * t / 2]; return [[z0 + e[0], y0 + e[1]], [z1 + e[0], y1 + e[1]], [z1 - e[0], y1 - e[1]], [z0 - e[0], y0 - e[1]]] })(a, b), { w, b: 0 })
  // the shield: a plate bent over between hull and drum
  k.one(() => { const S = [[3.3, 2.96], [4.5, 3.08], [4.8, 3.02], [4.95, 2.84], [5.0, 2.25]]; for (let i = 0; i < 4; i++) sheet(k, [[-2.2, S[i][1], S[i][0]], [2.2, S[i][1], S[i][0]], [2.2, S[i + 1][1], S[i + 1][0]], [-2.2, S[i + 1][1], S[i + 1][0]]], .05) }); k.mirror(() => k.at(2.08, 0, 0, () => A.prism(k, [[2.62, 3.0], [4.4, 3.04], [4.7, 2.3], [3.75, 2.24]], { w: .06, b: 0 })))
  for (const s of [1, -1]) {
    // the bracket on the hull and the ram that lifts the girder
    k.at(s * 2.4, 0, 0, () => { bar(k, [2.02, 1.6], [1.36, 2.3], .1, .16); bar(k, [2.0, 1.62], [3.15, 2.26], .1, .14); k.at(0, 1.62, 2.02, () => k.lathe([[.15, -.1], [.15, .1]], { axis: 'x', n: 10 })); k.at(-s * .1, 2.16, 1.5, () => A.brick(k, .2, .2, .5)) })
    k.tube([[s * 2.46, 1.6, 2.1], [s * 2.46, 1.57, 3.5]], .105, { n: 9 }); k.tube([[s * 2.46, 1.57, 3.5], [s * 2.46, 1.54, 4.44]], .058, { n: 7, m: 'metal' })
    tilt(() => k.at(s * 2.46, 0, 0, () => {
      // the girder: a web between two flanges, with ribs; the left one runs on to a counterweight, with two rows of holes
      const end = s > 0 ? -1.35 : -1.1, y0 = -.3, y1 = .2
      A.prism(k, s > 0 ? [[D - .22, y1], [D - .22, y0], [end, y0], [-2.85, -.06], [end, y1]] : [[D - .5, y1], [D - .5, y0], [-.85, y0], [end, y1]], { w: .09, b: 0 }); for (const y of [y0, y1]) A.prism(k, [[D - .3, y + .025], [D - .3, y - .025], [end, y - .025], [end, y + .025]], { w: .27, b: 0 })
      k.one(() => { for (const z of [3.45, 2.8, 2.15, 1.5]) k.at(s * .085, -.07, z, () => A.brick(k, .09, .56, .05)) })
      A.prism(k, [[-.02, -.3], [.5, -.3], [.24, -.86], [.08, -.86]], { w: .16, b: 0 }); A.prism(k, [[.75, -.32], [3.1, -.32], [3.05, -.52], [2.15, -1.06], [.72, -.98]], { w: .4, b: .03 }); A.prism(k, [[D - .5, -.3], [D - .62, -.3], [D - .72, -.72], [D - .56, -.72]], { w: .1, b: 0 })
      if (s > 0) { A.prism(k, [[-.45, -.33], [-1.95, -.33], [-1.05, -1.02], [-.5, -1.04]], { w: .42, b: .03 }); A.prism(k, [[-1.3, .22], [-1.4, .44], [-1.75, .4], [-2.8, -.02], [-2.4, -.12]], { w: .2, b: .02 }); k.one(() => { for (const y of [.09, -.19]) for (let i = 0; i < 6; i++) k.at(.047, y, -.2 - i * .2, () => k.lathe([[.045, 0], [0, .008]], { axis: 'x', n: 8, m: 'ink' })) }) }
    }))
  }
  tilt(() => {
    k.at(-2.4, -.5, .62, () => k.lathe([[.12, 0], [.12, 4.8]], { axis: 'x', n: 10 }))
    // the drive along the right girder: the case of its chain and the gears beside the drum, with the signs on their front
    k.at(-2.46, 0, 0, () => { A.prism(k, [[.05, .23], [.05, .66], [D - .5, .6], [D - .5, .22]], { w: .4, b: .03 }) })
    k.at(0, 0, D, () => {
      k.at(-2.66, 0, 0, () => { A.prism(k, [[-.62, .4], [-.5, .64], [.3, .7], [.44, .56], [.54, -.56], [.34, -.8], [-.5, -.7]], { w: .66, b: .04 }); const id = k.piece; k.one(() => { for (const y of [.4, 0, -.4]) k.at(-.335, y, .2, () => k.lathe([[0, -.03], [.035, 0]], { axis: 'x', n: 5 })) })
        if (sign) { const n = [0, .089, 1]; A.on(k, [0, .26, .468], n, () => { k.plate(rect(.44, .44), .012, { m: 'trim', b: 0 }); const q = k.piece; k.at(0, .012, 0, () => census(k, sign, .27, { on: q })) }); A.on(k, [0, -.27, .515], n, () => bull(k, id, .52)) } })
      // the drum, its discs, the lugs in rows around it, a chain on each
      k.lathe([[.31, -2.18], [.31, 2.18]], { axis: 'x', n: 18 }); k.at(2.2, 0, 0, () => cutter(k, 1)); k.at(-2.2, 0, 0, () => cutter(k, -1, false))
      const lug = Array.from({ length: 43 }, (_, i) => { const a = i / 6 * PI * 2 + i * .05; return [-2.04 + i * .0971, Math.atan2(Math.sin(a), Math.cos(a))] })
      k.one(() => { for (const [x, a] of lug) k.at(x, 0, 0, () => k.at(0, .3, 0, () => A.prism(k, [[-.14, -.03], [.15, -.03], [.07, .15], [0, .16]], { w: .075, b: 0 })), [a, 0, 0]) })
      k.at(0, 0, 0, () => k.one(() => lug.forEach(([x, a], i) => flailChain(k, x, a, 2.3, { sway: Math.sin(i * 7.3) * .035 }))), [lift, 0, 0])
    })
  })
  // the drive at the hull: the gears, the long hub, the joint, the shaft up to the case
  k.at(-2.5, 2.46, 1.92, () => k.box(.52, .94, .62, { b: .05 })); k.at(-2.56, 2.54, 2.23, () => k.lathe([[.27, 0], [.25, .08], [.16, .72], [.16, .78]], { axis: 'z', n: 14, hi: [1] })); k.at(-2.56, 2.64, 3.12, () => { k.lathe([[.13, -.15], [.13, .15]], { axis: 'x', n: 10 }); k.at(0, 0, -.12, () => A.brick(k, .16, .2, .24)) }); k.tube([[-2.56, 2.66, 3.16], [-2.5, 2.76, 4.3]], .075, { n: 8 })
}
// Sherman Crab, 1944: the long British M4A4 with two girders beside its tracks that carry a drum as wide as the tank, hung with heavy chains to beat mines out of the ground; the shaft that turns it runs along the right side, and two bent poles with lamps stand at the back.
models['us-sherman-crab'] = { family: 'us-sherman', real: true, paint: { ...BRITISH, trim: '#b03a2c' }, paints: { us: { main: '#5f623e' } }, build(rig, u) {
  const o = { army: u.army }, L = .66
  lightGear(rig, { ...LONG, face: 'steel' })
  rig.add('body', null, k => {
    const on = hull56(k, { long: L, hoods: 'plated' }); deck56(k, { long: L, gun: false, face: 'steel', tools: false, lights: false, back: false }); sternBox(k, -5.14)
    for (const { side, z, id } of on) if (z > 0 && side > 0 || z < 0) A.on(k, [side * 2.225, 2.68, z > 0 ? z + .19 : z], [side, 0, 0], () => k.at(0, .072, 0, () => (z > 0 ? census(k, 'T148090', .19, { on: id }) : mark(k, o.army, .38))))
    // a bin on the left side; at the back two poles with lamps for those that follow, and two bins with chalk that mark the edges of the lane
    k.at(2.2, 0, -.42, () => { A.prism(k, [[0, 3.22], [.46, 3.16], [.48, 2.76], [.14, 2.44], [0, 2.44]], { w: 2.5, b: .04 }) }, [0, PI / 2, 0]); k.one(() => { for (const z of [-1.2, .3]) k.at(2.69, 3.08, z, () => A.brick(k, .05, .2, .12, { m: 'frame' })) })
    k.mirror(() => {
      k.at(1.72, 2.72, -3.88, () => A.brick(k, .22, .16, .26)); k.tube([[1.72, 2.7, -3.88], [1.72, 3.2, -3.94], [1.72, 3.6, -4.2], [1.72, 3.88, -4.7], [1.72, 3.98, -5.1]], .05, { n: 6, step: 2 }); k.at(1.72, 4.0, -5.16, () => k.lathe([[0, -.1], [.17, -.09], [.17, -.03], [.08, .06], [0, .08]], { axis: 'z', n: 12 }), [.2, 0, 0])
      k.at(1.86, 0, 0, () => { A.prism(k, [[-4.86, 2.1], [-4.8, 2.6], [-4.86, 2.86], [-5.08, 2.92], [-5.32, 2.84], [-5.52, 2.66], [-5.64, 2.4], [-5.64, 2.16], [-5.56, 2.06]], { w: .66, b: .03 }); A.prism(k, [[-5.3, 2.1], [-5.52, 2.1], [-5.46, 1.8], [-5.36, 1.8]], { w: .24, b: 0 }); k.at(0, 2.91, -5.1, () => A.handle(k, .3, .08)) })
    })
  })
  rig.add('secondary', null, k => flail(k, { sign: o.army === 'us' ? undefined : '53' }))
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turretLow(k); fittingsEarly(k, { ...o, star: .4 }) })
  rig.main = rig.add('main', g, k => gun75r(k))
  return { tur }
} }

// ---------------------------------------------------------------- the Calliope
/** A road wheel lying on a surface: the crews carried them on the front plate. */
export const spareRoadWheel = k => k.at(0, .17, 0, () => { const lx = (p, o) => k.lathe(p, { n: 16, ...o }); lx([[.32, -.17], [.43, -.17], [.43, .15], [.4, .18], [.32, .18]], { m: 'rubber' }); lx([[.33, .17], [.27, .08], [.14, .05], [.12, .12], [0, .13]], { hi: [0] }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .1, 0, () => k.at(0, 0, .21, () => A.brick(k, .06, .05, .16)), [0, i / 5 * PI * 2, 0]) }) })
/** The T34 launcher over the turret, in the frame of the turret: 36 tubes in two rows above, two blocks of 12 below, the posts on the turret's sides with their long springs, and the arm down to the gun. Returns the ends of the tubes. */
export function calliope(k) {
  const y = 2.62, z0 = -1.55, L = 3.9, r = .1, p = .218, mouth = []
  // the tubes of a block are one piece, and so are their ends: thin lines between them, clear holes
  const block = T => { const each = f => k.one(() => { for (const [x, yy, z, l] of T) k.at(x, yy, z, () => f(l)) }), lz = (q, m) => k.lathe(q, { axis: 'z', n: 7, m }); each(l => lz([[r, 0], [r, l]])); each(l => { lz([[r + .012, l], [.058, l + .012]], 'metal'); lz([[.06, l + .01], [0, l - .1]], 'ink') }); each(() => { lz([[.066, -.014], [r + .008, -.004]], 'metal'); lz([[0, -.008], [.07, -.012]], 'ink') }); for (const [x, yy, z, l] of T) mouth.push([x, yy, z + l]) }
  for (const row of [0, 1]) block(Array.from({ length: 18 }, (_, i) => [(i - 8.5) * p + (row ? .03 : -.03), y + row * .2, z0, L]))
  for (const s of [1, -1]) for (const row of [0, 1]) block(Array.from({ length: 6 }, (_, i) => [s * (2.5 + i) * p, y - .56 + row * .2, z0 + .1, L - .3]))
  // the cross bars that hold them, with uprights at their ends
  for (const z of [-1.12, .75]) { k.at(0, y - .17, z, () => A.brick(k, 4.3, .12, .2)); for (const s of [1, -1]) { k.at(s * 2.09, y - .24, z, () => A.brick(k, .08, .86, .22, { foot: true })); k.at(s * (5 * p), y - .43, z, () => A.brick(k, 6.3 * p, .1, .16)); k.at(s * 1.82 * p, y - .4, z, () => A.brick(k, .07, .5, .16)); k.at(s * 8.2 * p, y - .4, z, () => A.brick(k, .07, .5, .16)) } }
  // the posts: bolted to the wall of the turret, each with its spring
  k.mirror(() => {
    k.at(2.06, 0, -.62, () => { k.at(0, .26, 0, () => k.box(.2, 2.14, .34, { foot: true, b: .03 })); for (const q of [.5, 1.1]) k.at(-.26, q, 0, () => A.brick(k, .5, .16, .5)); k.at(.12, .5, 0, () => A.brick(k, .05, .22, .5)); k.one(() => k.at(-.06, .72, .32, () => { k.lathe([[.035, 0], [.035, 1.5]], { n: 6, m: 'frame' }); for (let i = 0; i < 15; i++) k.at(0, .32 + i * .078, 0, () => k.lathe([[.06, -.028], [.1, 0], [.06, .028]], { n: 8, m: 'metal' }), [.16, 0, .1]) })); k.at(-.03, .74, .26, () => A.brick(k, .12, .1, .2)); k.at(-.03, 2.2, .26, () => A.brick(k, .14, .1, .24)); k.at(0, 2.4, 0, () => k.lathe([[.17, -.16], [.17, .16]], { axis: 'x', n: 10 })) })
  })
  k.at(-2.1, 2.3, -.62, () => k.lathe([[.08, 0], [.08, 4.2]], { axis: 'x', n: 8 }))
  // the arm: a square frame in two halves clamped round the barrel, and one rod in two parts up to the middle of the front cross bar
  k.at(0, .57, 2.62, () => { for (const x of [.24, -.24]) k.at(x, .06, 0, () => A.brick(k, .1, .62, .24)); for (const y of [.27, -.21]) k.at(0, y, 0, () => A.brick(k, .58, .12, .24)); k.one(() => { for (const x of [.24, -.24]) k.at(x, .37, 0, () => k.lathe([[.05, 0], [.05, .05], [0, .06]], { n: 6 })) }); for (const x of [.1, -.1]) k.at(x, .42, 0, () => A.brick(k, .05, .24, .2)); k.at(-.15, .46, 0, () => k.lathe([[.045, 0], [.045, .3]], { axis: 'x', n: 7, m: 'metal' })) })
  k.tube([[0, 1.03, 2.62], [0, 1.72, 1.76]], .085, { n: 8 }); k.tube([[0, 1.7, 1.78], [0, 2.4, .9]], .055, { n: 7 }); k.at(0, 1.74, 1.73, () => A.brick(k, .2, .16, .16), [-.9, 0, 0]); k.at(0, 2.36, .84, () => A.brick(k, .34, .16, .3))
  // the wires that fire them
  for (const s of [1, -1]) k.tube([[s * .5, 1.0, -.9], [s * .7, 1.5, -1.7], [s * .8, 2.0, -1.75], [s * .8, 2.2, -1.5]], .03, { n: 4, m: 'frame', step: 2 })
  return mouth
}
// Sherman Calliope, 1944: a 75 mm Sherman of 1943 (steep front, plates before the drivers, nose in one piece) under a raft of 60 rocket tubes: two wide rows above, two hanging blocks below, carried on posts at the turret's sides and tilted by an arm on the gun.
models['us-sherman-calliope'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  lightGear(rig, { face: 'chevron' })
  rig.add('body', null, k => {
    const on = hull56(k, { nose: 1, hoods: 'plated' }); deck56(k, { engine: 'm4' })
    for (const { side, z } of on) if (z < 0 || side > 0) A.on(k, [side * 2.225, 2.68, z], [side, 0, 0], () => k.at(0, .072, 0, () => mark(k, o.army, .42)))
    front56(k, 0, .3, () => spareRoadWheel(k)); front56(k, 0, .75, () => spareRoadWheel(k))
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turretLow(k); fittingsEarly(k, { ...o, loader: 'oval', star: .4, starZ: .42 }) })
  rig.second = rig.add('secondary', g, k => gun75r(k))
  rig.main = rig.add('main', tur, k => ({ mouth: calliope(k) }))
  return { tur }
} }

// ---------------------------------------------------------------- the Crocodile
/**
 * The armoured trailer with 1,800 litres of fuel that the Crocodile tanks pull (Churchill and Sherman): a low box of slanted plates on two tall tyres, with the armoured link to the tank in front. z: where its axle is; its link ends 4.05 in front of that, 2.0 high.
 */
export function fuelTrailer(rig, { z = 0, node } = {}) {
  const g = rig.node(node ?? null, [0, 0, z]), m = v => v * 1.7, half = (w, f, b) => [[0, f], [.42, f], [w, f - .42], [w, b + .1], [w - .12, b], [0, b]].map(([x, q]) => [m(x), m(q)])
  rig.add('body', g, k => {
    A.shell(k, [[.59, .56, 1.0, -.94], [.86, .86, 1.2, -1.55], [1.22, .88, 1.54, -1.6]].map(([y, w, f, b]) => A.slice(half(w, f, b), m(y))), { b: .03 }); A.shell(k, [[1.22, .88, 1.54, -1.6], [1.52, .7, 1.3, -1.48]].map(([y, w, f, b]) => A.slice(half(w, f, b), m(y))), { b: .05 })
    // the lids of the tank and the bottles of gas, on the roof; rivets along its edge; eyes to lift it by
    k.at(0, m(1.52), 0, () => { k.at(0, 0, m(-.06), () => k.plate(A.oblong(m(1.1), m(2.3), .12), .06, { b: .025 })); for (const [x, q] of [[.28, .7], [-.28, .35], [.28, -.35], [-.28, -.75]]) k.at(m(x), .06, m(q), () => k.lathe([[.2, 0], [.2, .06], [.12, .1], [.12, .17], [0, .18]], { n: 12, hi: [1, 3] })); k.at(m(.4), .05, m(.98), () => k.rod(.07, .42, { axis: 'y', n: 8, m: 'frame' })) })
    k.mirror(() => {
      k.one(() => { for (let i = 0; i < 10; i++) A.on(k, [m(.86), m(1.265), m(1.0 - i * .26)], [1, .6, 0], () => k.lathe([[.05, 0], [0, .05]], { n: 4 })) }); for (const q of [.72, -1.0]) A.on(k, [m(.76), m(1.42), m(q)], [1, .6, 0], () => A.liftEye(k, .1), [0, 0, 1])
      // the sockets for its props, front and back
      for (const [q, l] of [[.78, .42], [-1.52, .46]]) k.at(m(.94), m(1.02), m(q), () => { k.lathe([[.13, 0], [.15, .03], [.15, m(l) - .05], [.13, m(l)], [.09, m(l)]], { axis: 'z', n: 10 }); k.lathe([[.09, m(l) - .01], [0, m(l) - .06]], { axis: 'z', n: 8, m: 'ink' }) })
      k.at(m(.8), m(.6), 0, () => A.brick(k, .5, .3, .5, { m: 'frame' }))
    })
    k.at(m(-.62), m(1.6), m(-1.2), () => k.rod(.1, m(2.1), { n: 10, m: 'main' }))
    // the link: an armoured box over the joint of the fuel pipe, the arm below it with its ring
    A.prism(k, [[1.1, 1.24], [1.2, 1.6], [2.1, 1.6], [2.12, 1.52], [2.02, 1.26]].map(p => p.map(m)), { w: m(.46), b: .05 }); k.at(0, m(1.4), m(2.03), () => { k.lathe([[.26, 0], [.26, .1], [.2, .12]], { axis: 'z', n: 14, hi: [1] }); k.lathe([[.2, .08], [0, .08]], { axis: 'z', n: 12, m: 'ink' }) })
    A.prism(k, [[1.3, 1.24], [2.0, 1.2], [2.36, 1.08], [2.36, .98], [1.9, .98], [1.2, 1.08]].map(p => p.map(m)), { w: m(.24), b: .03 }); k.at(0, m(1.03), m(2.42), () => k.lathe([[.09, -.05], [.18, -.05], [.18, .05], [.09, .05], [.09, -.05]], { n: 12, m: 'metal' }))
  })
  const R = m(.6), w = m(.3)
  wheels(rig, { node: g, at: [[m(1.1), 0, R, w]], look: k => {
    const lx = (p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }), h = w / 2; lx([[R * .6, -h * .8], [R * .93, -h], [R * .97, -h * .8], [R * .97, h * .8], [R * .93, h], [R * .6, h * .8]], { m: 'rubber' })
    k.one(() => { for (let i = 0; i < 18; i++) for (const s of [1, -1]) k.at(s * h * .52, 0, 0, () => k.at(0, R * .975, 0, () => A.brick(k, h * .95, R * .07, R * .15, { m: 'rubber' }), [0, s * -.45, 0]), [(i + (s > 0 ? 0 : .5)) / 18 * PI * 2, 0, 0]) })
    lx([[R * .6, h * .5], [R * .61, h * .9], [R * .55, h * .92], [R * .5, h * .3], [R * .3, h * .42], [R * .26, h * .95], [R * .16, h * 1.1], [0, h * 1.1]], { hi: [1, 5] }); lx([[0, -h * .6], [R * .6, -h * .6]], { m: 'frame', n: 14 }); A.studs(k, 8, R * .39, h * .4, .05)
  } })
}
/** The flame gear of the Sherman Crocodile on the hull (sign: the unit's code on the front of the box, with the triangle of an armoured unit behind it): the armoured box at the right of the front plate, the plated pipe along the upper edge of the right side and the joint for the trailer at the back. The gun itself is flameGun, at FLAME. */
export function flameGear(k, { long = 0, sign } = {}) {
  const z1 = -4.7 - long, e = edge56
  k.at(-1.76, 0, 0, () => { A.prism(k, [[1.76, 3.46], [2.96, 3.5], [3.08, 3.42], [3.22, 2.6], [1.76, 3.1]], { w: .98, b: .05 }); k.one(() => { for (const x of [-.4, -.13, .13, .4]) k.at(x, 3.34, 3.1, () => k.lathe([[.04, 0], [0, .05]], { axis: 'z', n: 4 })) })
    const id = k.piece; if (sign) A.on(k, [0, 3.18, 3.126], [0, .168, 1], () => { const way = k.m.determinant() < 0 ? -1 : 1; k.at(.07 * way, .004, 0, () => stencil(k, sign, .15, { on: id })); painted(k, id, () => k.one(() => { A.begin(k, 'accent'); const P = [[-.36, .075], [-.44, -.07], [-.28, -.07]].map(([x, z]) => [x * way, z]); for (let i = 0; i < 3; i++) { const [a, b, c] = [0, 1, 2].map(q => P[(i + q) % 3]), t = (p, q) => [p[0] + (c[0] - p[0]) * .2 * q, .012, p[1] + (c[1] - p[1]) * .2 * q]; const q = [t(a, 0), t(b, 0), t(b, 1), t(a, 1)]; k.quad(...(way > 0 ? q.reverse() : q), [0, 1, 0]) } })) })
  })
  // the pipe in its armour: one straight casing with a sloping top, from the box down to the back corner, where it turns in behind the hull
  k.at(-2.29, 0, 0, () => A.prism(k, [[1.8, 3.41, .12], [1.8, 3.25, .25], [1.8, 2.95, .25], [z1 - .16, e(z1) - .36, .25], [z1 - .16, e(z1) - .08, .25], [z1 - .16, e(z1) + .08, .12]], { b: 0 }))
  k.tube([[-2.36, e(z1) - .2, z1], [-2.3, e(z1) - .24, z1 - .42], [-1.7, e(z1) - .3, z1 - .72], [-.3, e(z1) - .34, z1 - .82]], .13, { n: 8, step: 3 })
  A.prism(k, [[z1 - .3, 2.66], [z1 - .98, 2.62], [z1 - 1.08, 2.48], [z1 - 1.02, 1.94], [z1 - .4, 1.88]], { w: .74, b: .05 }); k.at(0, 1.72, z1 - .7, () => k.lathe([[.1, -.2], [.1, .12]], { n: 8, m: 'metal' }))
}
/** Where the flame gun stands on the hull. */
export const FLAME = [-1.76, 3.48, 2.42]
/** The flame gun: a small box on a round foot between two flat shields with bolts; in its square mouth lie the jet and the hole of the lighter. Returns its mouth. */
export function flameGun(k) {
  k.lathe([[.32, 0], [.32, .06], [.23, .1], [.23, .22]], { n: 14, hi: [1] }); A.prism(k, [[-.46, .24], [-.34, .58], [.36, .58], [.36, .2], [-.4, .2]], { w: .4, b: .03 })
  // the mouth: four plates round a dark box
  A.prism(k, [[.34, .62], [.72, .6], [.72, .55], [.34, .55]], { w: .44, b: 0 }); A.prism(k, [[.34, .22], [.66, .22], [.66, .17], [.34, .17]], { w: .44, b: 0 }); k.at(0, .385, .37, () => A.brick(k, .4, .34, .03, { m: 'ink' }))
  k.at(-.06, .39, .36, () => { k.lathe([[.1, 0], [.1, .24], [.065, .25]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[.066, .245], [0, .1]], { axis: 'z', n: 8, m: 'ink' }) }); k.at(.12, .47, .36, () => k.lathe([[.04, 0], [.04, .2], [0, .2]], { axis: 'z', n: 7, m: 'metal' }))
  k.mirror(() => {
    k.at(.24, 0, 0, () => { A.prism(k, [[-.4, .16], [-.4, .62], [.3, .66], [.8, .62], [.8, .3], [.6, .14]], { w: .04, b: 0 }); k.one(() => { for (const [z, y] of [[-.3, .54], [-.3, .26], [.1, .57], [.1, .24], [.48, .56], [.48, .24], [.72, .54]]) k.at(.02, y, z, () => k.lathe([[.032, 0], [0, .035]], { axis: 'x', n: 5 })) }) })
    sheet(k, [[.24, .58, -.36], [.24, .16, -.36], [.42, .1, -.68], [.42, .5, -.68]], .035)
  })
  return { mouth: [[-.06, .39, .74]] }
}
// Sherman Crocodile, 1945: the long M4A4 with its 75 mm gun, a flame gun on an armoured box at the right of the front plate, a plated pipe along the right side, and behind it the low armoured fuel trailer of the Churchill Crocodile on two tall tyres.
models['us-sherman-crocodile'] = { family: 'us-sherman', real: true, paint: OLIVE, paints: { uk: SCC15 }, build(rig, u) {
  const o = { army: u.army }, L = .66
  lightGear(rig, { ...LONG, face: 'chevron' })
  rig.add('body', null, k => {
    const on = hull56(k, { long: L, hoods: 'smooth' }); deck56(k, { long: L, vent: false }); flameGear(k, { long: L, sign: o.army === 'us' ? '9A-739' : undefined })
    for (const { side, z, id } of on) if (side > 0) A.on(k, [2.225, 2.66, z], [1, 0, 0], () => k.at(0, .072, 0, () => { if (o.army !== 'us') census(k, 'T147620', .23, { on: id }) }))
    A.on(k, [2.225, 2.6, -1.3], [1, 0, 0], () => mark(k, o.army, .44))
  })
  fuelTrailer(rig, { z: -10.2 })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3]), f = rig.node(null, FLAME)
  rig.add('turret', tur, k => { turretLow(k); fittingsEarly(k, { ...o, star: .42, mg: false }); A.wrapMark(k, o.army, .42, (x, y) => [-wallAt(CAST75LOW, .56 + y, -.82 + x), .56 + y, -.82 + x]) })
  rig.second = rig.add('secondary', g, k => gun75r(k)); rig.main = rig.add('main', f, k => flameGun(k))
  rig.tick.push(q => { f.rotation.y = Math.max(-1.2, Math.min(1.2, q.aim ?? 0)) })
  return { tur }
} }

// ---------------------------------------------------------------- the last ones: a smooth plate at 47 degrees, each with its own deck, back and gear
/** The figures 0 to 9 and the letters and the dot of U.S.A. and R as brush strokes in a box of 1 by 1: a list of lines for each. */
const FIGURES = (() => {
  const E = (x, y, w, h, a, b) => { const n = Math.ceil(Math.abs(b - a) / 32); return Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n) * PI / 180; return [x + Math.sin(t) * w, y + Math.cos(t) * h] }) }, nine = [...E(.5, .7, .42, .28, 90, 450), ...E(.5, .3, .42, .28, 90, 240)]
  return { 0: [E(.5, .5, .42, .48, 0, 372)], 1: [[[.2, .78], [.56, .98], [.56, .02]]], 2: [[...E(.5, .7, .42, .28, -75, 115), [.08, .03], [.95, .03]]], 3: [[...E(.46, .75, .4, .23, -65, 180), ...E(.46, .27, .46, .25, 0, 240)]], 4: [[[.72, .02], [.72, .98], [.04, .3], [1, .3]]], 5: [[[.92, .97], [.2, .97], [.13, .52], ...E(.47, .31, .45, .29, -40, 235)]], 6: [nine.map(([x, y]) => [1 - x, 1 - y])], 7: [[[.05, .96], [.94, .96], [.4, .02]]], U: [[[.08, .98], ...E(.5, .32, .42, .3, 270, 90), [.92, .98]]], S: [[...E(.5, .75, .4, .23, 70, -180), ...E(.5, .26, .43, .25, 20, 250)]], A: [[[.02, .02], [.5, .98], [.98, .02]], [[.2, .32], [.8, .32]]], R: [[[.1, .02], [.1, .98], [.5, .98], ...E(.5, .74, .42, .24, 30, 180), [.1, .5]], [[.45, .5], [.95, .02]]], '.': [[[.3, .05], [.7, .05]]], 8: [[...E(.5, .75, .35, .23, 180, 540), ...E(.5, .27, .43, .25, 0, 360)]], 9: [nine] }
})()
/** Painted figures that follow any wall. at(u, v): the point u along the line of writing and v above its middle. slant: how far they lean over; wide: the width of one; w: how thick a stroke is, on: the id of the wall; hand: other strokes for some of them, in the same box. */
export function wrapFigures(k, text, h, at, { slant = 0, wide = h * .5, w = h * .17, gap = h * .26, on, m = 'accent', hand } = {}) {
  const all = [...text], D = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  const P = (u, v) => { const e = .02, p = at(u, v), a = at(u + e, v).map((x, i) => x - p[i]), b = at(u, v + e).map((x, i) => x - p[i]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); return [p.map((x, i) => x + n[i] / l * .02), n.map(x => x / l)] }
  painted(k, on, () => k.one(() => {
    A.begin(k, m); all.forEach((c, i) => { for (const line of hand?.[c] ?? FIGURES[c] ?? []) {
      // long strokes in short pieces, the edges of the stroke meet at the corners
      const L = []; line.map(([x, y]) => [(i - (all.length - 1) / 2) * (wide + gap) + (x - .5) * (wide - w) + (y - .5) * h * slant, (y - .5) * (h - w)]).forEach((q, j, R) => { if (!j) return L.push(q); const a = R[j - 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / .24)); for (let t = 1; t <= n; t++) L.push([lerp(a[0], q[0], t / n), lerp(a[1], q[1], t / n)]) })
      const last = L.length - 1, R = L.map((q, j) => { const a = D(L[Math.max(0, j - 1)], L[Math.max(1, j)]), b = D(L[Math.min(last - 1, j)], L[Math.min(last, j + 1)]), t = D([0, 0], [a[0] + b[0], a[1] + b[1]]), g = w / 2 / Math.max(.6, t[0] * a[0] + t[1] * a[1]), o = j === 0 ? -w * .4 : j === last ? w * .4 : 0; return [1, -1].map(s => P(q[0] + t[0] * o - t[1] * g * s, q[1] + t[1] * o + t[0] * g * s)) })
      for (let j = 0; j < last; j++) { const q = [R[j][0], R[j][1], R[j + 1][1], R[j + 1][0]]; k.quad(...q.map(x => x[0]), q.map(x => x[1])) }
    } })
  }))
}
/** Lines of a stencil too small to read: each line is a list of strips [from, to] along the writing. at: as in wrapFigures. gap: from one line to the next. */
export const smallPrint = (k, on, lines, at, { h = .035, gap = .075, m = 'accent' } = {}) => painted(k, on, () => k.one(() => { A.begin(k, m); lines.forEach((L, i) => { const y = ((lines.length - 1) / 2 - i) * gap; for (const [a, b] of L) { const P = [[a, y - h / 2], [b, y - h / 2], [b, y + h / 2], [a, y + h / 2]].map(p => at(...p)), u = P[1].map((x, q) => x - P[0][q]), v = P[3].map((x, q) => x - P[0][q]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); k.quad(...P.map(p => p.map((x, q) => x + n[q] / l * .012)), n.map(x => x / l)) } }) }))
/** A flat toothed ring in the plane of Y and Z with its outer face at x: ri its hole, ro the foot of the teeth, rt their tips. */
function toothed(k, x, { n = 13, ri = .25, ro = .43, rt = .58, h = .07, back = true } = {}) {
  const p = (r, a, q) => [q, Math.cos(a) * r, Math.sin(a) * r], s = PI * 2 / n
  A.begin(k, 'main'); for (let i = 0; i < n; i++) {
    const a = i * s, b = a + s, c = a + s / 2, t = .05, F = q => [p(ri, a, q), p(ri, b, q), p(ro, a, q), p(ro, b, q), p(rt, c - t, q), p(rt, c + t, q)], [f, g] = [F(x), F(x - h)]
    k.quad(f[0], f[2], f[3], f[1]); k.quad(f[2], f[4], f[5], f[3]); k.quad(f[2], g[2], g[4], f[4]); k.quad(f[4], g[4], g[5], f[5]); k.quad(f[5], g[5], g[3], f[3]); k.quad(f[1], g[1], g[0], f[0]); if (back) k.quad(g[1], g[3], g[2], g[0])
  }
}
const lathX = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o })
/** The plain sprocket of the last Shermans, cut from flat plate: 13 pointed teeth and a round hole with nine nuts in it. d: where its two rings sit; holes: as Chrysler made it, the toothed ring bolted on with 13 lugs, an opening under each tooth between them, nine large nuts on the plate inside; bolts: a plain closed ring with 13 small bolts round its hole. */
export const plainSprocket = (k, d = .26, { holes = false, bolts = false } = {}) => {
  toothed(k, d + .035, holes ? { ri: .24, ro: .45 } : bolts ? { ro: .45 } : {}); if (bolts) k.one(() => { for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2; k.at(d + .034, Math.cos(t) * .315, Math.sin(t) * .315, () => lathX(k, [[.03, 0], [.024, .03], [0, .03]], { n: 6 })) } }); toothed(k, -d + .035, { ri: .2 })
  if (holes) {
    const x = d + .036, p = (r, a) => [x + .004, Math.cos(a) * r, Math.sin(a) * r]; lathX(k, [[.27, -d], [.27, d - .03], [.27, x + .006], [.15, x + .01], [.14, x + .03], [0, x + .035]], { n: 20, hi: [3] })
    k.one(() => { A.begin(k, 'ink'); for (let i = 0; i < 13; i++) { const c = (i + .5) / 13 * PI * 2; k.quad(p(.305, c - .07), p(.4, c - .115), p(.4, c + .115), p(.305, c + .07)); k.tri(p(.4, c - .115), p(.44, c), p(.4, c + .115)) } })
    k.one(() => { for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2; k.at(x, Math.cos(t) * .315, Math.sin(t) * .315, () => lathX(k, [[.026, 0], [.02, .025], [0, .025]], { n: 6 })) } for (let i = 0; i < 9; i++) { const t = i / 9 * PI * 2; k.at(x, Math.cos(t) * .2, Math.sin(t) * .2, () => lathX(k, [[.036, 0], [.036, .05], [0, .055]], { n: 6 })) } }); return
  }
  lathX(k, [[.27, -d], [.27, d - .03], [.23, d - .03], [.23, d - .05], [0, d - .05]], { hi: [1] }); lathX(k, [[.13, d - .05], [.12, d - .01], [0, d]], { n: 10 })
  k.one(() => { for (let i = 0; i < 9; i++) { const t = i / 9 * PI * 2; k.at(d - .05, Math.cos(t) * .185, Math.sin(t) * .185, () => lathX(k, [[.036, 0], [.036, .05], [0, .055]], { n: 6, m: 'frame' })) } })
}
/**
 * The gear with upright springs of the last tanks: like shermanGear, with the plain sprocket (holes, bolts: see there) and smooth dished wheels and idlers. ribs: the road wheels have a deeper dish with so many ribs.
 */
export const discGear = (rig, { z = 0, face = 'steel', holes = false, bolts = false, ribs = 0 } = {}) => {
  const c = [2.71, .285, -2.15].map(q => q + z), at = c.flatMap(q => [q + .725, q - .725]), r = .432, y = .59
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link: A.blockLink({ face }), sag: .014,
    road: [{ at, y, r, look: k => { lathX(k, [[r - .1, -.19], [r - .01, -.19], [r, .16], [r - .03, .19], [r - .09, .19]], { m: 'rubber', n: 18 }); lathX(k, [[r - .09, .185], [r - .12, .19], [r - .15, .15], [r * .34, .05], [r * .3, .06], [r * .28, .15], [r * .2, .18], [0, .185]], { n: 18, hi: [1, 5] }); lathX(k, [[0, -.18], [r - .1, -.18]], { n: 12 }); if (ribs) k.one(() => { for (let i = 0; i < ribs; i++) k.at(.115, 0, 0, () => k.at(0, r * .53, 0, () => A.brick(k, .09, r * .44, .06)), [(i + .3) / ribs * PI * 2, 0, 0]) }) } }],
    sprocket: { at: [4.27 + z, 1.34], r: .5, look: k => plainSprocket(k, .26, { holes, bolts }) },
    idler: { at: [-4.13 + z, 1.3], r: .47, look: k => { lathX(k, [[.42, -.18], [.47, -.18], [.47, -.06], [.4, -.05], [.4, .05], [.47, .06], [.47, .17], [.45, .18], [.41, .18], [.37, .12], [.17, .04], [.16, .13], [.12, .18], [0, .19]], { n: 20, hi: [6, 11] }); lathX(k, [[0, -.17], [.43, -.17]], { n: 12 }) } },
    rollers: { at: c.map(q => [q - .76, 1.56]), r: .18, look: k => lathX(k, [[0, -.18], [.18, -.18], [.18, .18], [.13, .18], [.11, .12], [.06, .12], [.05, .2], [0, .2]], { n: 12, hi: [1] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => A.springBogie(k)); k.at(-.36, 1.3, -4.13 + z, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}
/** The tall travel lock of the long and the heavy guns, folded back on the front plate: its clamp stands over the edge of the roof. ring: a round clamp, for the howitzer, else two fingers. */
export const tallLock = (k, ring = false) => {
  k.one(() => { for (const s of [1, -1]) { k.at(s * .36, .07, -.02, () => A.brick(k, .13, .16, .18)); A.begin(k); k.tube([[s * .36, .12, .02], [s * .12, .17, .74], [s * .1, .17, .92]], .05, { n: 6, step: 1 }) } }); k.at(0, .16, .72, () => A.brick(k, .3, .1, .1))
  if (ring) k.at(0, .17, 1.06, () => k.lathe([[.15, -.07], [.22, -.07], [.22, .07], [.15, .07], [.15, -.07]], { n: 14, hi: [1] })); else k.one(() => { for (const s of [1, -1]) k.tube([[s * .1, .17, .9], [s * .2, .17, 1.02], [s * .19, .17, 1.18]], .055, { n: 6, step: 2 }) })
}
/** The armoured cap of a tank for oil or water: a low dome with lugs. */
export const domeCap = (k, r = .19) => { k.lathe([[r + .05, 0], [r + .05, .03], [r, .04], [r * .9, .09], [r * .5, .13], [0, .14]], { n: 14, hi: [1] }); k.one(() => { for (const a of [.6, 2.7, 4.8]) k.at(Math.sin(a) * r * .95, .06, Math.cos(a) * r * .95, () => A.brick(k, .1, .07, .1), [0, a, 0]) }) }
/** The cap of a fuel tank behind a bent guard that is open to the front and to the middle. s: 1 on the left, -1 on the right. */
const guardedCap = (k, s) => { A.arc(k, [.3, .345], [-.02, .15], s > 0 ? [.75, 4.9] : [-4.9, -.75], { axis: 'y', n: 12 }); k.lathe([[.17, 0], [.17, .07], [.12, .11], [0, .12]], { n: 12, hi: [1] }); k.at(0, .12, 0, () => A.brick(k, .28, .05, .06)) }
/** A holder for spare track or cleats: three round bars between two plates. It lies on a wall, +Z up. */
export const trackHolder = (k, { w = .64, h = .56, d = .24 } = {}) => { k.one(() => { for (const s of [1, -1]) k.at(s * w / 2, d / 2, 0, () => A.brick(k, .045, d, h)) }); k.one(() => { for (const z of [-1, 0, 1]) k.at(-w / 2, d * .58, z * h * .32, () => k.rod(.066, w, { axis: 'x', m: 'main', n: 8 })) }) }
/** The rack for the crew's rolls, folded up on the back plate: a flat tray with a rail at each end, on hinges. */
export const rollRack = (k, { w = 2.3, h = .5 } = {}) => { k.one(() => { for (const x of [-.85, 0, .85]) k.at(x, .05, h / 2 + .06, () => A.brick(k, .22, .14, .16)) }); k.at(0, .08, 0, () => k.box(w - .3, .15, h, { b: .02 })); k.mirror(() => { k.at(w / 2 - .1, .12, 0, () => A.brick(k, .08, .25, h + .04)); k.one(() => { for (const z of [-.15, .15]) k.at(w / 2 + .02, .06, z, () => A.brick(k, .16, .1, .08)) }) }) }
/** The outlet of the diesels: a box of fine slats below the back plate, all across between the tracks. It slants forward below and hides both pipes. */
export function exhaustSlats(k) {
  const Z = y => lerp(-4.52, -4.92, (y - 1.18) / .52); A.prism(k, [[-4.86, 1.72], [-4.46, 1.18], [-4.2, 1.18], [-4.2, 1.72]], { w: 2.5, b: 0, m: 'ink' })
  k.one(() => { for (let i = 0; i < 9; i++) { const y = 1.63 - i * .052; k.at(0, y, Z(y), () => A.brick(k, 2.52, .022, .1), [.5, 0, 0]) } }); k.at(0, 1.7, -4.95, () => A.brick(k, 2.56, .07, .07)); k.at(0, 1.17, -4.51, () => A.brick(k, 2.62, .05, .07)); k.at(0, 1.42, -4.71, () => A.brick(k, .06, .5, .05), [-.65, 0, 0])
  k.mirror(() => { k.at(1.3, 0, 0, () => A.prism(k, [[-4.2, 1.86], [-4.94, 1.73], [-4.94, 1.66], [-4.54, 1.14], [-4.2, 1.14]], { w: .05, b: 0 })); k.at(1.2, 1.72, -4.98, () => A.brick(k, .12, .1, .1)); k.at(.55, 1.12, -4.5, () => k.tube([[-.07, .04, 0], [-.05, -.06, 0], [.05, -.06, 0], [.07, .04, 0]], .022, { n: 4, step: 1 })) })
}
/** The low wall on the roof that keeps shells and splashes off the turret ring: along both sides and behind, there with small brackets for a strap. */
export const splash47 = k => {
  k.mirror(() => { k.at(1.79, 3.36, -.75, () => A.brick(k, .045, .14, 1.98), [0, .115, 0]); k.at(1.56, 3.36, .8, () => A.brick(k, .045, .14, 1.42), [0, -.52, 0]) }); k.at(0, 3.36, -1.71, () => A.brick(k, 3.1, .14, .045))
  k.one(() => { for (let i = 0; i < 7; i++) k.at((i - 3) * .3, 3.35, -1.76, () => A.brick(k, .07, .1, .08)) })
}
/** The engine deck of the diesel M4A2: two narrow doors of bars side by side, four armoured caps beside them, one large plate behind, and what lies on the shoulders. */
export function deckA2(k) {
  const T = TOP47, D = (x, z, fn, turn) => T.put(k, x, z, fn, turn)
  // the doors with bars that run fore and aft, their hinges and grips; the plates on both sides
  k.mirror(() => {
    D(.455, -2.6, () => { k.at(0, 0, 0, () => A.louvre(k, 1.62, .9, { n: 10, cross: 4, rim: .07 }), [0, PI / 2, 0]); k.at(-.3, .06, -.76, () => A.handle(k, .2, .09)); k.one(() => { for (const z of [-.62, .5]) k.at(.47, .05, z, () => A.brick(k, .14, .08, .15)) }) })
    D(1.12, -2.6, () => k.plate(rect(.42, 1.64, .03), .035, { b: .01 })); for (const z of [-1.88, -2.32]) D(1.13, z, () => domeCap(k, .15))
  })
  // the plate over the back of the engines with its bolts and the oil cap; the wall that keeps splashes off the turret ring
  D(0, -4.0, () => { k.plate(rect(2.62, 1.12, .04), .04, { b: .015 }); k.one(() => { for (let i = 0; i < 7; i++) for (const z of [.49, -.49]) k.at((i - 3) * .41, .038, z, () => k.lathe([[.034, 0], [.02, .025], [0, .025]], { n: 6 })) }); k.at(.3, .04, .27, () => domeCap(k, .17)) })
  splash47(k)
  D(-.1, -4.13, () => A.tool(k, 'sledge', .85), PI / 2); D(.1, -4.4, () => A.tool(k, 'wrench', 1.15), -PI / 2)
  // on the shoulders: fuel caps, the oval lids over the cleats, eyes, the tail lamps
  k.mirror(() => {
    D(1.62, -1.92, () => guardedCap(k, 1)); D(1.7, -4.14, () => { k.plate(oval(.23, .36, 18), .05, { b: .015 }); k.at(0, .05, 0, () => k.lathe([[.06, 0], [.06, .05], [0, .06]], { n: 8 })) }); D(1.56, -3.62, () => A.liftEye(k, .16), PI / 2); D(1.97, -4.5, () => tailLamp(k))
  })
  // tools on the right, the towing cable on the left
  D(-2.02, -2.95, () => A.tool(k, 'shovel', .7)); D(-1.62, -3.0, () => A.tool(k, 'axe', .8)); D(-2.05, -1.05, () => A.tool(k, 'bar', .75)); D(-1.8, -1.15, () => A.tool(k, 'pick', .62), PI)
  { const Y = (x, z) => [x, T.y(x, z) + .06, z]; A.cable(k, [...cableFront47, [1.95, 3.36, 1.5], [1.98, 3.36, .7], Y(2.02, -.3), Y(2.03, -1.6), Y(1.96, -2.6), Y(1.7, -3.2), Y(1.34, -3.6), Y(1.3, -4.3)], { r: .045, step: 2 }) }
}
/** What is low on the back of such a hull: towing eyes with shackles and the hook for a trailer. */
export const towing47 = k => {
  k.mirror(() => A.on(k, [.86, 1.02, -4.06], [0, -.35, -1], () => { A.brick(k, .28, .18, .2, { foot: true }); k.at(0, .15, 0, () => A.shackle(k, { w: .22, l: .32 })) }))
  A.on(k, [0, 1.02, -4.06], [0, -.35, -1], () => { A.brick(k, .3, .16, .26, { foot: true }); k.tube([[0, .12, .06], [0, .3, .06], [0, .34, -.04], [0, .26, -.12]], .05, { n: 6, step: 2 }) })
}
/** The back of the diesel: the folded rack above, a holder with three bars at each corner, the box of slats below. */
export function backA2(k) {
  TOP47.back(k, 0, 2.66, () => rollRack(k)); k.mirror(() => { TOP47.back(k, 1.78, 2.44, () => trackHolder(k)); k.at(1.78, 2.05, -4.86, () => A.brick(k, .84, .07, .06)); k.one(() => { for (const x of [1.48, 1.78, 2.08]) k.at(x, 2.05, -4.89, () => k.lathe([[0, -.02], [.03, 0]], { axis: 'z', n: 5 })) }) })
  exhaustSlats(k); towing47(k)
}
// M4A2(76)W of the Red Army, tank 913 of the 9th Guards Tank Brigade in Austria, May 1945: the diesel Sherman with the narrow track, smooth dished wheels, engine doors narrower than the turret, a box of fine slats under the back plate, the tall turret with two round hatches and a bare gun.
models['us-sherman-m4a2-76'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  discGear(rig)
  rig.add('body', null, k => {
    hull47(k); bow47(k, { lock: tallLock }); deckA2(k); backA2(k)
    if (u.army !== 'su') k.mirror(() => A.on(k, [2.225, 2.72, .9], [1, 0, 0], () => k.at(0, .01, 0, () => mark(k, u.army, .44))))
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .56, 1.5])
  rig.add('turret', tur, k => {
    turret76(k); const on = k.piece; fittings76(k, { army: u.army, star: 0 })
    // the number as it was written on by hand: more than half as high as the wall, thin, a 1 without a hook and a 3 with a flat top
    const hand = { 9: [[[.96, .8], [.8, .96], [.5, .98], [.2, .84], [.08, .62], [.22, .46], [.5, .46], [.8, .62], [.96, .86], [.84, .5], [.62, .24], [.3, .02]]], 1: [[[.6, .98], [.44, .1]]], 3: [[[.1, .94], [.5, .99], [.94, .94], [.62, .62], [.42, .54], [.72, .5], [.84, .32], [.68, .1], [.36, -.06], [.04, -.02]]] }
    if (u.army === 'su') for (const s of [1, -1]) wrapFigures(k, '913', .7, (a, b) => [s * sideAt(CAST76, box76, .68 + b, .34 - s * a), .68 + b, .34 - s * a], { slant: .22, wide: .36, w: .07, gap: .02, on, hand })
  })
  rig.main = rig.add('main', g, k => gun76(k, { round: true, tip: 5.35 }))
  return { tur }
} }

/** The point of the smooth late nose x from its middle and v above the middle of its face, for signs on it. */
export const onNose47 = (x, v) => { const N = NOSE47, L = []; let d = 0; for (let i = 1; i < N.length; i++) { const l = Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1]); L.push([d, l, i]); d += l } const q = .98 - v, [a, l, i] = L.find(e => q <= e[0] + e[1]) ?? L[L.length - 1], t = (q - a) / l; return [x, lerp(N[i - 1][1], N[i][1], t), lerp(N[i - 1][0], N[i][0], t)] }
/** A white star in a ring that is broken at its five points. at(u, v): the point of the wall u across and v above the middle; R: the outer half width; on: the id of the wall; ring: false for the star alone; gaps: where else the ring is broken, as angles from the top; tip, rim: how far the star and the inside of the ring reach. */
export function ringStar(k, R, at, { on, m = 'accent', ring = true, gaps, tip = .74, rim = .76, star = true } = {}) {
  const P = (u, v) => { const e = .02, p = at(u, v), a = at(u + e, v).map((x, i) => x - p[i]), b = at(u, v + e).map((x, i) => x - p[i]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); return [p.map((x, i) => x + n[i] / l * .035), n.map(x => x / l)] }
  const q = (...c) => { const [a, b, d, e] = c.map(([r, t]) => P(Math.sin(t) * r, Math.cos(t) * r)); const j = d[0].map((x, y) => x - a[0][y]), l = e[0].map((x, y) => x - b[0][y]), f = j.map((_, y) => j[(y + 1) % 3] * l[(y + 2) % 3] - j[(y + 2) % 3] * l[(y + 1) % 3]).reduce((t, x, y) => t + x * a[1][y], 0), o = f < 0 ? [e, d, b, a] : [a, b, d, e]; k.quad(...o.map(x => x[0]), o.map(x => x[1])) }, S = PI * 2 / 5
  painted(k, on, () => k.one(() => { A.begin(k, m); if (star) for (let i = 0; i < 5; i++) {
    // each point of the star in small pieces, so that it follows a round wall
    const a = i * S, r = ring ? R * tip : R; for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const f = (t, e) => { const x = [lerp(0, Math.sin(a) * r, t), lerp(0, Math.cos(a) * r, t)], b = a + s * S / 2, y = t < .309 ? [Math.sin(b) * r * .382 * t / .309, Math.cos(b) * r * .382 * t / .309] : [lerp(Math.sin(b) * r * .382, Math.sin(a) * r, (t - .309) / .691), lerp(Math.cos(b) * r * .382, Math.cos(a) * r, (t - .309) / .691)], p = e ? y : x; return [Math.hypot(...p), Math.atan2(p[0], p[1])] }, T = [0, .309, .54, .77, 1]; q(f(T[j], 0), f(T[j], 1), f(T[j + 1], 1), f(T[j + 1], 0)) }
    if (ring && !gaps) for (let j = 0; j < 5; j++) { const f = t => a + .07 + (S - .14) * t / 5; q([R * rim, f(j)], [R * rim, f(j + 1)], [R, f(j + 1)], [R, f(j)]) }
  }
  if (gaps) gaps.forEach((a, i) => { const l = ((gaps[(i + 1) % gaps.length] - a) % (PI * 2) + PI * 2) % (PI * 2) || PI * 2, n = Math.ceil(l / .28), f = t => a + .045 + (l - .09) * t / n; for (let j = 0; j < n; j++) q([R * rim, f(j)], [R * rim, f(j + 1)], [R, f(j + 1)], [R, f(j)]) })
  }))
}
// ---------------------------------------------------------------- level springs and the wide track (HVSS)
/** One shoe of the 23 inch track of steel (T80): a pair of pads with a bent bar on each, connectors at both ends and the guide in the middle. */
export const wideShoe = (k, w, p) => {
  const a = w / 2 - .06, b = p * .42, y0 = -.05, y1 = .045, q = (...c) => k.quad(...c)
  A.begin(k, 'frame'); q([-a, y1, b], [a, y1, b], [a, y1, -b], [-a, y1, -b]); q([-a, y0, -b], [a, y0, -b], [a, y0, b], [-a, y0, b]); q([a, y0, -b], [a, y1, -b], [a, y1, b], [a, y0, b]); q([-a, y0, b], [-a, y1, b], [-a, y1, -b], [-a, y0, -b])
  A.begin(k, 'metal'); for (const s of [1, -1]) for (const [x0, z0, x1, z1] of [[.07, -.3, .27, .16], [.27, .16, .44, .16]]) {
    const A0 = [s * x0 * w, z0 * p], B0 = [s * x1 * w, z1 * p], h = .062, t = p * .17, e = [[A0, B0], [B0, A0]][s > 0 ? 0 : 1], [u, v] = e
    q([u[0], y1, u[1] + t], [v[0], y1, v[1] + t], [v[0], y1 + h, v[1]], [u[0], y1 + h, u[1]]); q([v[0], y1, v[1] - t], [u[0], y1, u[1] - t], [u[0], y1 + h, u[1]], [v[0], y1 + h, v[1]])
  }
  // the connectors, one over each joint; the guide points to the wheels
  const c = p * .39, z = p / 2, h = -.27, g = p * .26; for (const s of [1, -1]) { const x = s * w / 2, i = x - s * .075; for (const [u, v] of [s > 0 ? [i, x] : [x, i]]) { q([u, .055, z + c], [v, .055, z + c], [v, .055, z - c], [u, .055, z - c]); q([u, -.055, z + c], [v, -.055, z + c], [v, .055, z + c], [u, .055, z + c]); q([v, -.055, z - c], [u, -.055, z - c], [u, .055, z - c], [v, .055, z - c]) } s > 0 ? q([x, -.055, z + c], [x, -.055, z - c], [x, .055, z - c], [x, .055, z + c]) : q([x, -.055, z - c], [x, -.055, z + c], [x, .055, z + c], [x, .055, z - c]) }
  q([-.05, .07, z + c], [.05, .07, z + c], [.05, .07, z - c], [-.05, .07, z - c]); for (const s of [1, -1]) { q([s * .05, -.04, z + s * g], [s * .05, -.04, z - s * g], [s * .02, h, z - s * g * .5], [s * .02, h, z + s * g * .5]); q([-s * .05, -.04, z + s * g], [s * .05, -.04, z + s * g], [s * .02, h, z + s * g * .5], [-s * .02, h, z + s * g * .5]) }
}
/** A pair of rubber-tyred wheels side by side with a gap for the guides: a dish with a ring of bolts. r: with the tyre, rim: without it; bolts: how many. */
const tyredPair = (k, r, rim, { bolts = 8, x = .245, w = .25, hub = .1, n = 16 } = {}) => {
  const h = w / 2; k.at(-x, 0, 0, () => { lathX(k, [[rim, -h], [r - .01, -h], [r, h], [rim, h]], { m: 'rubber', n: n - 2 }); lathX(k, [[0, -h - .005], [rim, -h - .005]], { n: 10 }) })
  k.at(x, 0, 0, () => { lathX(k, [[r - .01, -h], [r, h - .03], [r - .025, h], [rim + .01, h]], { m: 'rubber', n }); lathX(k, [[0, -h], [r - .02, -h]], { m: 'frame', n: 10 }); lathX(k, [[rim + .01, h - .01], [rim - .02, h + .008], [rim * .82, h - .05], [hub * 1.2, h - .03], [hub, h + .04], [0, h + .06]], { n, hi: [0, 3] }); if (bolts) A.studs(k, bolts, (rim * .82 + hub) / 2 + .02, h - .045, .03) })
}
/** One bogie with its level spring: two arms, the ringed spring between them, the damper above it, the bracket on the hull and the small roller on top. The axles are at y = 0. */
export function levelBogie(k) {
  for (const d of [1, -1]) {
    A.prism(k, [[d * .12, .06], [d * .14, .24], [d * .42, .34], [d * .5, .56], [d * .52, .86], [d * .64, .86], [d * .67, .5], [d * .86, .1], [d * .84, -.08], [d * .7, -.1]], { w: .14, b: 0 }); k.at(0, .52, d * .43, () => A.brick(k, .3, .2, .16)); k.at(.15, .52, d * .43, () => lathX(k, [[.055, 0], [.05, .03], [.02, .035]], { n: 8 })); k.at(0, 0, d * .755, () => k.at(-.38, 0, 0, () => k.rod(.075, .76, { axis: 'x', n: 8 })))
  }
  k.at(0, .5, 0, () => k.lathe([[.1, -.37], [.16, -.34], [.19, -.26], [.19, -.1], [.175, -.09], [.175, -.07], [.2, -.06], [.2, .1], [.18, .11], [.18, .14], [.2, .15], [.2, .27], [.1, .37]], { axis: 'z', n: 12, hi: [2, 6, 10] }))
  k.at(0, .8, 0, () => k.lathe([[0, -.62], [.09, -.62], [.08, .1], [.095, .12], [.095, .62], [0, .62]], { axis: 'z', n: 9, hi: [2] })); k.at(-.02, 1.0, -.4, () => A.brick(k, .22, .26, .16))
  // the bracket low between the wheels with the plate that guides the track, and what holds it all on the hull
  k.at(.02, .12, 0, () => A.brick(k, .52, .28, .46)); k.at(.3, .03, 0, () => A.brick(k, .06, .44, .24)); k.one(() => { for (const y of [.1, -.02]) k.at(.33, y, 0, () => lathX(k, [[.03, 0], [0, .025]], { n: 6 })) }); k.at(-.42, .5, 0, () => A.brick(k, .22, 1.1, .5))
}
/** The gear of the last Shermans, measured from a photograph straight from the side: three bogies of two double wheels with level springs, the 23 inch track, two large rollers between the bogies and a small one on each, a sprocket of flat plate with two rows of holes. */
export const hvssGear = (rig, { z = 0 } = {}) => {
  const c = [2.71, .285, -2.15].map(q => q + z), at = c.flatMap(q => [q + .755, q - .755]), y = .6
  const small = k => { for (const x of [-.22, .22]) lathX(k, [[0, x - .1], [.16, x - .1], [.16, x + .1], [.1, x + .1], [.08, x + .13], [0, x + .13]], { n: 11, hi: [1] }) }
  return A.gear(rig, {
    half: 1.92, w: .993, pitch: .259, in: .055, link: wideShoe, sag: .01, road: [{ at, y, r: .4425, look: k => tyredPair(k, .4425, .3, { bolts: 8 }) }],
    sprocket: { at: [4.27 + z, 1.32], r: .5, look: k => { for (const d of [.4, -.47]) toothed(k, d + .035, { ri: .24, ro: .44, rt: .59, back: d < 0 }); lathX(k, [[.24, -.45], [.24, .37], [.23, .37], [.23, .16]], { n: 16 }); lathX(k, [[.23, .16], [.12, .16], [.1, .22], [0, .22]], { n: 12, m: 'frame' }); k.one(() => { for (let i = 0; i < 26; i++) { const t = i / 26 * PI * 2, R = i % 2 ? .33 : .405; k.at(.436, Math.cos(t) * R, Math.sin(t) * R, () => lathX(k, [[.032, 0], [0, .004]], { n: 5, m: 'ink' })) } }) } },
    idler: { at: [-4.0 + z, 1.31], r: .455, look: k => tyredPair(k, .455, .36, { bolts: 10, x: .235, w: .22, hub: .12 }) },
    rollers: { at: [[2.71 + z, 1.66, .16], [1.5 + z, 1.56, .28], [.285 + z, 1.66, .16], [-.87 + z, 1.56, .28], [-2.15 + z, 1.66, .16]].map(([a, b, r]) => [a, b + r - .16]), r: .16 },
    still: k => {
      for (const q of c) { k.at(0, y, q, () => levelBogie(k)); k.at(0, 1.66, q, () => small(k)) }
      for (const q of [1.5, -.87]) k.at(0, 1.56, q + z, () => { tyredPair(k, .28, .2, { bolts: 8, hub: .06, n: 16 }); k.at(-.5, 0, 0, () => k.rod(.09, .8, { axis: 'x', n: 8 })) })
      k.at(-.42, 1.31, -4.0 + z, () => { k.rod(.13, .36, { axis: 'x', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) })
    },
  })
}
/** Two spare shoes for the track on the side of the hull, held by a bent strap. They lie on the wall, +Z up. */
const sideShoes = k => { k.one(() => { for (const x of [-.26, .26]) k.at(x, .07, 0, () => A.brick(k, .42, .12, .25, { m: 'frame' })) }); k.one(() => { for (const x of [-.26, .26]) { k.at(x - .12, .14, .05, () => A.brick(k, .2, .03, .05)); k.at(x + .1, .14, -.05, () => A.brick(k, .2, .03, .05)); k.at(x, .14, 0, () => A.brick(k, .05, .03, .14)) } for (const x of [-.51, 0, .51]) k.at(x, .06, 0, () => A.brick(k, .05, .12, .2)) }) }
/** The shelves over the wide track: a narrow plate along each side on sloping struts, a broad curved mudguard in front, two spare shoes in three places a side. */
export function wideFenders(k, { shoes = [.05, -1.02, -3.26] } = {}) {
  k.mirror(() => {
    k.at(2.39, 2.055, -.4, () => A.brick(k, .36, .04, 9.06)); k.at(2.56, 2.04, -.4, () => A.brick(k, .035, .1, 9.06)); k.at(1.98, 2.055, -4.84, () => A.brick(k, 1.18, .05, .2))
    { const F = [[2.1, 4.02], [2.08, 4.4], [2.0, 4.66], [1.84, 4.86]]; for (let i = 0; i < 3; i++) sheet(k, [[1.36, ...F[i]], [2.57, ...F[i]], [2.57, ...F[i + 1]], [1.36, ...F[i + 1]]], .05) } k.at(1.38, 0, 0, () => A.prism(k, [[4.0, 2.1], [4.66, 2.03], [4.87, 1.84], [4.86, 1.5], [4.72, 1.24], [4.5, 1.5], [4.2, 1.9]], { w: .05, b: 0 }))
    k.one(() => { for (const z of [3.75, 2.68, 1.69, .62, -.47, -1.56, -2.12, -2.68, -3.8, -4.5]) k.at(2.37, 2.2, z, () => A.brick(k, .035, .42, .1), [0, 0, .75]) })
    for (const z of shoes) A.on(k, [2.225, 2.32, z], [1, 0, 0], () => sideShoes(k))
  })
}
/** The small horn that stood beside the left lamp from the spring of 1944, on its foot: it looks to +Z. */
export const horn = k => { k.at(0, .05, 0, () => A.brick(k, .08, .16, .1)); k.at(0, .18, 0, () => { k.lathe([[0, -.2], [.05, -.19], [.05, -.06], [.03, -.04], [.04, .04], [.11, .14], [.12, .15]], { axis: 'z', n: 10, hi: [4] }); k.lathe([[.1, .145], [0, .08]], { axis: 'z', n: 10, m: 'ink' }) }) }
/**
 * The engine deck of the late M4A3 (V8): two large doors of bars that run fore and aft, the plate behind them, the shoulders with caps, eyes, stays and tail lamps. tools: on the right shoulder and across the rear plate. cable: the towing cable along the left.
 */
export function deckA3(k, { tools = true, across = tools, cable = true } = {}) {
  const T = TOP47, D = (x, z, fn, turn) => T.put(k, x, z, fn, turn)
  D(0, -2.12, () => k.plate(rect(2.6, .7, .04), .04, { b: .015 })); splash47(k)
  k.mirror(() => D(.655, -3.13, () => { k.at(0, 0, 0, () => A.louvre(k, 1.24, 1.27, { n: 14, cross: 3, rim: .08 }), [0, PI / 2, 0]); k.at(-.42, .06, -.56, () => A.handle(k, .22, .1)); k.one(() => { for (const z of [-.44, .46]) k.at(.6, .06, z, () => A.brick(k, .16, .07, .2)) }) }))
  D(0, -4.16, () => { k.plate(rect(2.6, .74, .04), .05, { b: .02 }); k.one(() => { for (let i = 0; i < 6; i++) k.at((i - 2.5) * .48, .05, -.31, () => k.lathe([[.034, 0], [.02, .025], [0, .025]], { n: 6 })); for (const x of [-1.24, 1.24]) for (const z of [.3, 0]) k.at(x, .05, z, () => k.lathe([[.034, 0], [.02, .025], [0, .025]], { n: 6 })) }); k.at(.98, .05, .2, () => k.lathe([[.09, 0], [.09, .07], [.06, .1], [0, .1]], { n: 10, hi: [1] })) })
  if (across) { D(-.1, -4.06, () => A.tool(k, 'sledge', .85), PI / 2); D(.1, -4.32, () => A.tool(k, 'wrench', 1.15), -PI / 2) }
  k.mirror(s => { D(1.62, -1.92, () => guardedCap(k, 1)); D(1.7, -2.86, () => k.at(0, .13, 0, () => A.brick(k, .2, .26, .035))); D(1.72, -3.62, () => A.liftEye(k, .16), PI / 2); D(1.92, -4.5, () => tailLamp(k)) })
  if (tools) { D(-2.03, -3.3, () => A.tool(k, 'shovel', .7)); D(-1.5, -3.4, () => A.tool(k, 'axe', .72)); D(-2.05, -1.05, () => A.tool(k, 'bar', .75)); D(-1.86, -1.2, () => A.tool(k, 'pick', .6), PI) }
  if (cable) { const Y = (x, z) => [x, T.y(x, z) + .06, z]; A.cable(k, [...cableFront47.slice(cable === true ? 0 : cable), [1.95, 3.36, 1.5], [1.98, 3.36, .7], Y(2.03, -.3), Y(2.05, -1.6), Y(2.0, -2.6), Y(1.96, -3.2), Y(1.9, -3.9)], { r: .045, step: 2 }) }
}
// M4A3(76)W with level springs, USA 3031867, built at Detroit in October 1944, near Charmes in January 1945: the wide steel track on paired wheels under narrow shelves, spare shoes along its sides, the long gun with a two-chambered brake, stars in broken rings on the turret, the nose and the engine deck.
models['us-sherman-m4a3-76-hvss'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  hvssGear(rig)
  rig.add('body', null, k => {
    const ids = {}, on = hull47(k, ids), T = TOP47; bow47(k, { horn: [1.95, .74, horn], lock: tallLock, guards: false, rings: 1.84 }); deckA3(k, { across: false, cable: false }); wideFenders(k)
    T.back(k, 0, 2.66, () => rollRack(k)); exhaustVanes(k); towing47(k)
    if (u.army === 'us') {
      ringStar(k, .5, onNose47, { on: ids.nose })
      ringStar(k, .5, (x, v) => [-x, T.y(x, -3.55 + v) + .085, -3.55 + v])
      // the number in the dull blue drab of the maker, hardly lighter than the hull; white lines of a stencil at the front of the left side, chalk on the right
      for (const s of [1, -1]) for (const [t, y] of [['U.S.A.', 2.55], ['3031867', 2.35]]) wrapFigures(k, t, .12, (a, b) => [s * 2.226, y + b, -4.16 - s * a], { on, w: .022, m: 'metal' })
      const chalk = (t, h, y, z, o) => wrapFigures(k, t, h, (a, b) => [-2.226, y + b, z + a], { on, w: .02, ...o }); chalk('1', .2, 2.68, -2.0); chalk('0', .36, 2.68, -2.0, { wide: .34 }); chalk('R', .17, 2.72, 2.6)
      smallPrint(k, on, [[[-.27, -.02], [.02, .27]], [[-.25, .1], [.14, .2]], [[-.27, -.06], [-.02, .25]]], (a, b) => [2.226, 2.55 + b, 3.04 - a])
    }
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .56, 1.5])
  rig.add('turret', tur, k => {
    turret76(k); const on = k.piece; fittings76(k, { army: u.army, split: false, star: 0 })
    if (u.army === 'us') for (const s of [1, -1]) ringStar(k, .55, (a, b) => [s * sideAt(CAST76, box76, .67 + b, .36 - s * a), .67 + b, .36 - s * a], { on })
  })
  rig.main = rig.add('main', g, k => gun76(k, { brake: true, round: true, tip: 5.6, steps: [[.8, .165], [1.4, .155], [2.9, .142], [2.95, .122], [5.3, .105]] }))
  return { tur }
} }

// ---------------------------------------------------------------- the 105 mm howitzer and the bulldozer
/** An eye that stands in the plane of Y and Z. */
const ringEye = (k, r = .11) => k.at(0, 0, 0, () => A.liftEye(k, r), [0, PI / 2, 0])
/** The howitzer M4 in its mount M52: a deep cast shield with rolled edges and a round cheek at each end, a collar, a short thick barrel, the machine gun on the left. g is at the trunnions. */
export function gun105(k) {
  const P = [[-.22, -.4], [.12, -.41], [.31, -.34], [.44, -.17], [.48, .04], [.44, .24], [.29, .38], [.06, .43], [-.22, .4]]
  skin(k, [[1.0, .55, .8], [.98, .84, .92], [.9, .97, .98], [.76, 1, 1], [-.76, 1, 1], [-.9, .97, .98], [-.98, .84, .92], [-1.0, .55, .8]].map(([x, q, h]) => P.map(([z, y]) => [x, y * h, z < 0 ? z : z * q])), { soft: true })
  // the round cheeks: each a flat disc that turns in the rim of the shield, which goes round its front half
  k.mirror(() => { k.at(0, 0, .03, () => { k.lathe([[.34, .95], [.34, 1.0], [.32, 1.015], [0, 1.015]], { axis: 'x', n: 20, hi: [1] }); k.at(0, 0, 0, () => A.arc(k, [.355, .43], [.9, 1.05], [-2.9, .35], { n: 12 }), [0, PI / 2, 0]) }); k.at(.56, .4, .12, () => ringEye(k)) })
  k.lathe([[.4, .38], [.33, .46], [.24, .52], [.215, .56], [.215, .7], [.17, .73]], { axis: 'z', n: 20, hi: [4] })
  k.at(.56, .2, .4, () => { k.lathe([[.14, -.06], [.12, .06], [.08, .12], [.06, .125]], { axis: 'z', n: 12 }); k.lathe([[.045, .1], [.045, .4], [.03, .41], [0, .41]], { axis: 'z', n: 7, m: 'frame' }) })
  k.at(-.52, .2, .45, () => { k.lathe([[.1, -.06], [.09, .02], [.065, .025]], { axis: 'z', n: 10 }); k.lathe([[.066, .026], [0, .026]], { axis: 'z', n: 8, m: 'ink' }) }); k.at(.27, .22, .45, () => k.lathe([[.07, -.03], [.06, .015], [0, .02]], { axis: 'z', n: 8 }))
  let tip = 2.47; k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.6, .165], [1.2, .155], [tip, .132]], { bore: .09, n: 16 }))
  return { mouth: [[0, 0, tip]] }
}
/** What is on the high turret that carries it: the flange of the flat front, a second fan at the back and over it the three legs that carry the post of the heavy machine gun, the foot of the aerial, the socket and the two arms to stow that gun on the bustle. star: the size of the star on its sides. */
export function fittings105(k, { army, star = .38 } = {}) {
  const C = CAST75; A.on(k, [0, .55, 1.02], [0, .36, 1], () => { k.plate(A.oblong(2.3, 1.1, .26), .14, { b: .03 }); k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .23, .14, .47, () => k.lathe([[.028, 0], [0, .03]], { n: 5 })); k.mirror(() => { for (let i = 0; i < 4; i++) k.at(1.09, .14, .26 - i * .2, () => k.lathe([[.028, 0], [0, .03]], { n: 5 })) }) }) }); k.at(0, 1.13, .82, () => ringEye(k))
  k.at(-.76, 1.18, -.45, () => A.visionCupola(k, { r: .82 })); fitted(k, C); k.at(.74, 1.16, -.42, () => A.ovalHatch(k, { w: .64, l: .96 }), [0, .5, -.1])
  roofed(k, C, 1.1, .78, () => { k.lathe([[.12, -.06], [.12, .07], [.075, .08]], { n: 10, hi: [1] }); k.lathe([[.075, .078], [0, .02]], { n: 8, m: 'ink' }) }, [.35, 0, -.25]); roofed(k, C, .62, -1.45, () => mastBase(k), undefined, -.03)
  roofed(k, C, .13, -1.3, () => A.mushroom(k, .24, .1), undefined, -.04)
  roofed(k, C, .02, -1.34, () => { k.one(() => { for (const t of [.2, 2.3, 4.4]) k.at(Math.sin(t) * .19, .09, Math.cos(t) * .19, () => A.brick(k, .09, .07, .34), [.5, t, 0]) }); k.at(0, .12, 0, () => A.browning(k, { h: .36 })) })
  k.at(.1, .74, -1.92, () => gunSocket(k)); gunRests(k, { at: [.66, .98, -1.72] })
  if (star) for (const s of [1, -1]) A.wrapMark(k, army, star, (u, v) => [s * wallAt(C, .6 + v, -.14 + u), .6 + v, -.14 + u])
}
/** The bulldozer M1 for tanks with upright springs, measured from TM 9-719 and a museum piece: the blade 3.15 m wide and 1.22 m high, two long arms outside the tracks to brackets before the middle bogies, a tripod of plates behind the blade and one hydraulic jack on the nose that lifts it. up: how far it is raised, in radians. */
export function dozerM1(k, { up = .065 } = {}) {
  const PZ = .945, PY = .78
  k.at(0, PY, PZ, () => k.at(0, -PY, -PZ, () => {
    k.mirror(() => {
      // the arm, the end plate with its side bit, a stay from the arm to the foot of the tripod
      k.at(2.54, .78, 3.28, () => k.box(.23, .37, 4.95, { b: .02 })); k.at(2.655, 0, 0, () => { A.prism(k, [[6.77, 2.11], [6.58, 2.11], [6.32, 1.84], [5.74, 1.02], [5.72, .58], [5.9, .3], [6.74, .3]], { w: .06, b: 0 }); k.at(.02, 0, 0, () => A.prism(k, [[5.88, .34], [6.76, .36], [6.95, .05], [6.0, .05]], { w: .06, b: 0, m: 'metal' })) })
      k.at(1.72, .82, 5.62, () => A.brick(k, 1.62, .3, .2), [0, .42, 0]); k.at(1.95, .2, 0, () => { A.prism(k, [[6.68, .3], [6.96, -.15], [6.9, -.17], [6.58, .27]], { w: 1.5, b: 0, m: 'metal' }); k.one(() => { for (const x of [.3, .42, .54, .66]) A.on(k, [x, .12, 6.8], [0, .5, .85], () => k.lathe([[.035, 0], [0, .015]], { n: 6, m: 'ink' })) }) }); k.at(1.3, 1.25, 6.33, () => A.brick(k, .1, 1.2, .14))
      // the tripod: a side plate and a flange in front for each leg
      sheet(k, [[.2, 2.62, 5.1], [.22, 2.62, 5.46], [1.02, 1.1, 5.86], [1.0, 1.1, 5.12]], .05); sheet(k, [[.05, 2.62, 5.48], [.3, 2.62, 5.48], [1.24, 1.1, 5.88], [.52, 1.1, 5.88]], .05)
    })
    { // the hollow face of the blade, smooth
      const F = [[6.77, 2.115], [6.66, 1.93], [6.585, 1.74], [6.53, 1.54], [6.5, 1.33], [6.485, 1.12], [6.49, .9], [6.52, .7], [6.58, .5], [6.7, .28]], n = F.map((_, i) => { const a = F[Math.max(0, i - 1)], b = F[Math.min(9, i + 1)], l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [0, (b[0] - a[0]) / l, (a[1] - b[1]) / l] })
      k.one(() => F.slice(1).forEach(([z, y], i) => { const [Z, Y] = F[i]; k.quad([-2.63, y, z + .008], [2.63, y, z + .008], [2.63, Y, Z + .008], [-2.63, Y, Z + .008], [n[i + 1], n[i + 1], n[i], n[i]]) }))
    } A.prism(k, [[6.75, 2.11], [6.58, 1.78], [6.5, 1.4], [6.48, 1.02], [6.52, .7], [6.62, .42], [6.69, .3], [6.61, .3], [6.54, .4], [6.44, .68], [6.4, 1.02], [6.42, 1.42], [6.5, 1.82], [6.66, 2.11]], { w: 5.28, b: 0 })
    k.at(0, .2, 0, () => A.prism(k, [[6.68, .3], [6.96, -.15], [6.9, -.17], [6.58, .27]], { w: 2.38, b: 0, m: 'metal' })); k.one(() => { for (const x of [-1, -.86, -.72, -.58, .58, .72, .86, 1]) A.on(k, [x, .32, 6.8], [0, .5, .85], () => k.lathe([[.035, 0], [0, .015]], { n: 6, m: 'ink' })) })
    k.at(0, .72, 6.3, () => k.box(5.2, .36, .3, { b: .02 })); k.at(0, 1.86, 6.46, () => A.brick(k, 5.2, .14, .14)); k.at(0, 1.0, 5.68, () => k.box(2.1, .22, .46, { b: .02 }))
    k.at(0, 2.66, 5.27, () => { k.box(.46, .3, .42, { b: .03 }); k.at(-.36, .06, 0, () => k.rod(.09, .72, { axis: 'x', n: 10 })) }); k.tube([[-.6, 1.98, 6.5], [-.42, 2.26, 5.5]], .06, { n: 6 }); k.tube([[-.56, 2.05, 6.26], [-.48, 2.17, 5.82]], .085, { n: 6 })
  }), [-up, 0, 0])
  // the jack from the towing eyes on the nose to the top of the tripod
  const z = PZ + 4.325 * Math.cos(up) - 1.94 * Math.sin(up), y = PY + 1.94 * Math.cos(up) + 4.325 * Math.sin(up), z0 = 4.9, y0 = .98, l = Math.hypot(z - z0, y - y0)
  k.at(0, y0, z0, () => k.lathe([[.13, 0], [.15, .05], [.15, 1.3], [.2, 1.32], [.2, 1.42], [.17, 1.44], [.17, 1.52], [.2, 1.54], [.2, 1.62], [.09, 1.64], [.09, l]], { n: 14, hi: [3, 7] }), [Math.atan2(z - z0, y - y0), 0, 0])
  k.at(-.96, y0, z0, () => k.rod(.09, 1.92, { axis: 'x', n: 10 })); k.mirror(() => { k.at(.84, 0, 0, () => A.prism(k, [[4.45, 1.2], [4.72, 1.2], [5.02, 1.04], [5.02, .9], [4.86, .82], [4.4, .84]], { w: .12, b: 0 })); k.at(.22, 0, 0, () => A.prism(k, [[4.6, 1.12], [5.02, 1.1], [5.02, .88], [4.5, .86]], { w: .08, b: 0 })) })
  // the plate over the pipes down the nose
  k.at(-.34, 0, 0, () => A.prism(k, [[3.94, 2.3], [4.12, 2.3], [4.62, 2.12], [4.93, 1.76], [4.96, 1.46], [4.7, 1.44], [4.6, 1.74], [4.4, 1.96], [4.06, 2.08]], { w: .6, b: .02 }))
  // the brackets, bolted to the first and the middle bogie, with the pin of the arm and its two latches
  k.mirror(() => {
    k.at(2.3, 0, 0, () => A.prism(k, [[2.1, .96], [1.72, .98], [1.27, 1.51], [.6, 1.51], [.17, 1.12], [.17, .66], [2.1, .66]], { w: .07, b: 0 })); k.one(() => { for (const [zz, yy] of [[1.18, 1.42], [1.02, 1.42], [.86, 1.42], [.7, 1.42], [1.12, 1.27], [.92, 1.27], [.72, 1.27], [.34, 1.1], [.34, .84]]) A.on(k, [2.336, yy, zz], [1, 0, 0], () => k.lathe([[.04, 0], [.03, .035], [0, .04]], { n: 6 })) }); k.at(2.16, .9, .5, () => A.brick(k, .26, .3, .5)); k.at(2.16, .9, 1.7, () => A.brick(k, .26, .22, .4))
    k.at(2.52, 0, 0, () => A.prism(k, [[1.62, .94], [1.4, 1.3], [.88, 1.3], [.66, .98], [.66, .6], [.84, .56], [1.1, .6]], { w: .26, b: .02 })); k.at(2.64, .78, .82, () => lathX(k, [[.13, 0], [.13, .06], [.09, .07], [0, .07]], { n: 12 }))
    for (const zz of [1.5, 1.06]) A.on(k, [2.655, 1.0, zz], [1, 0, 0], () => k.at(0, .03, 0, () => A.brick(k, .15, .08, .5), [0, -.55, 0]))
  })
}
// M4A3 with the 105 mm howitzer, USA 30103307 of the 1st Tank Battalion in Italy, built at Detroit in May 1944, with the bulldozer M1 on it: a blade wider than the tank on two long arms that end at the middle bogies, a tripod and one jack on the nose; the short thick howitzer in a deep rounded shield.
models['us-sherman-105-dozer'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  discGear(rig, { face: 'chevron', holes: true })
  rig.add('body', null, k => {
    const on = hull47(k), T = TOP47; bow47(k, { horn: [1.95, .74, horn], lock: k => tallLock(k, true), shackles: false, ...EARLY47 }); deckA3(k); T.back(k, 0, 2.66, () => rollRack(k)); exhaustVanes(k); towing47(k)
    k.mirror(() => { T.back(k, 1.78, 2.44, () => trackHolder(k)); A.on(k, [2.225, 2.7, 1.55], [1, 0, 0], () => k.at(0, 0, 0, () => mark(k, u.army, .52), [0, 0, 0], [1, .3, 1])) }); dozerM1(k)
    if (u.army === 'us') for (const s of [1, -1]) wrapFigures(k, 'USA 30103307', .13, (a, b) => [s * 2.226, 2.42 + b, -3.9 - s * a], { on, w: .024 })
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .47, 1.38])
  rig.add('turret', tur, k => { turret75(k); fittings105(k, { army: u.army }) })
  rig.main = rig.add('main', g, k => gun105(k))
  return { tur }
} }

// ---------------------------------------------------------------- the M4A1: a hull cast in one piece
/** How high the middle of the cast hull is at z: level from the front to the middle of the turret, then it falls to the back. */
export const deckA1 = z => 3.3 - Math.max(0, -z) * .125
/** The outline of the cast hull, one half from the middle of the front to the middle of the back: [[x, z] of its lower edge, [x, z] of its roof, how much of its slope is the plain one of the front, how much the one of the back]. */
const castPlan = top => {
  const P = []; for (const x of [0, .14, .28, .41, .53, .65, .77, .89, 1.01, 1.13, 1.25]) P.push([[x, 3.98], [x, top], 1, 0])
  for (const [x, z, u, w, f] of [[1.37, 3.95, 1.27, top - .01, .97], [1.5, 3.84, 1.285, top - .08, .9], [1.65, 3.66, 1.29, top - .2, .8], [1.8, 3.43, 1.3, top - .34, .67], [1.94, 3.14, 1.3, top - .5, .52], [2.06, 2.8, 1.3, top - .68, .37], [2.15, 2.4, 1.3, top - .88, .22], [2.2, 1.95, 1.3, top - 1.1, .1]]) P.push([[x, z], [u, w], f, 0])
  for (const z of [1.45, .9, .3, -.3, -.9, -1.5, -2.1, -2.7, -3.25, -3.7]) P.push([[2.21, z], [1.3, Math.min(top - 1.25, z)], 0, 0])
  for (const [x, z, u, w, r] of [[2.21, -4.02, 1.3, -3.92, .1], [2.18, -4.24, 1.29, -4.06, .3], [2.1, -4.42, 1.27, -4.17, .55], [1.97, -4.54, 1.22, -4.25, .8], [1.8, -4.6, 1.14, -4.3, .95], [1.58, -4.62, 1.04, -4.32, 1], [1.36, -4.63, .95, -4.33, 1], [1.22, -4.63, .86, -4.34, 1], [1.1, -4.63, .76, -4.34, 1], [.95, -4.63, .64, -4.35, 1], [.5, -4.64, .34, -4.35, 1], [0, -4.64, 0, -4.35, 1]]) P.push([[x, z], [u, w], 0, r])
  return P
}
/** The lower edge of the cast hull: in the middle of the back it is arched over the doors of the engine. */
const castLip = ([x, z]) => (z > 3.3 ? 2.07 : z < -4.6 ? 2 + .27 * Math.max(0, Math.min(1, (1.42 - x) / .36)) ** .8 : 2.0 + Math.max(0, z - 1.5) * .038)
const soften = (a, b, s) => (a + b + Math.sqrt((a - b) ** 2 + s * s)) / 2
/** The swelling before a driver's hatch of the small kind: how high it is at x and z. */
const hoodA1 = (x, z) => { const q = Math.max(0, Math.abs(x - .86) - .34), v = Math.max(0, z - 2.82); return 3.36 - .11 * (z - 1.75) - q * q * 15 - v * v * 9 }
/**
 * The upper hull of the M4A1, one casting with round shoulders. late: that of 1944 with its steeper front and the large hatches, else that of the autumn of 1942 on, with a long swelling before each of its small hatches. Returns its shape: at(x, z): how high it is there; put(k, x, z, fn, turn): fn on it, +Y out of it, +Z to the front; wall(s, y, z): the point of its side; cover(k, a, b, { m, sides }): a field of another colour on it, between two lines; id: of the casting.
 */
export function castHull(k, { late = false } = {}) {
  const top = late ? 2.5 : 1.75, half = castPlan(top), N = 13, n = half.length, slope = late ? 1.16 : 1.226
  const point = (i, j) => {
    const [b, t, f, r] = half[i], q = j / (N - 1), a = q * PI / 2, y0 = castLip(b), e = lerp(lerp(3, 2.2, Math.max(0, Math.min(1, -b[1] / 3.6))), 2.3, r), front = Math.min(1, q * 1.02), cap = 1 - Math.max(0, 1 - front * slope), line = lerp(Math.min(front * slope, cap), (front * slope + 1 - Math.sqrt((front * slope - 1) ** 2 + .012)) / 2, Math.min(1, front * 2))
    const h = lerp(1 - Math.cos(a) ** (2 / e), front, f), v = j === N - 1 ? 1 : j === 0 ? 0 : lerp(Math.sin(a) ** (2 / e), line, f), x = lerp(b[0], t[0], h), z = lerp(b[1], t[1], h); let y = y0 + (deckA1(z) - y0) * v
    if (!late && f > .5 && j) y = Math.max(y, soften(y, hoodA1(x, z), .012) - .001)
    return [x, y, z]
  }
  const G = half.map((_, i) => Array.from({ length: N }, (_, j) => point(i, j))), at2 = (i, j) => { const c = Math.max(0, Math.min(N - 1, j)); return i < 0 ? G[-i][c].map((v, q) => (q ? v : -v)) : i >= n ? G[2 * n - 2 - i][c].map((v, q) => (q ? v : -v)) : G[i][c] }
  const nor = (i, j) => { const a = at2(i + 1, j), b = at2(i - 1, j), c = at2(i, j + 1), d = at2(i, j - 1), u = a.map((v, q) => v - b[q]), w = c.map((v, q) => v - d[q]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m) || 1; return m.map(v => v / l) }
  const M = G.map((g, i) => g.map((_, j) => nor(i, j))); let id
  k.one(() => {
    A.begin(k); id = k.piece
    const quad = (p, q) => { const f = (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]); k.quad(...p, q); return f }
    for (const s of [1, -1]) for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < N; j++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], o = s > 0 ? c : c.reverse(), g = A2 => o.map(([a, b]) => { const [x, y, z] = A2[a][b]; return [x * s, y, z] }); quad(g(G), g(M)) }
    // the roof between its edges, the floor over the tracks
    for (let i = 0; i + 1 < n; i++) { const a = G[i][N - 1], b = G[i + 1][N - 1], f = ([x, y, z], s) => [x * s, y, z]; if (Math.abs(a[2] - b[2]) > 1e-4) k.quad(f(a, 1), f(b, 1), f(b, -1), f(a, -1), [0, 1, 0]); const c = G[i][0], d = G[i + 1][0]; for (const s of [1, -1]) { const P = [f(c, s), f(d, s), [1.3 * s * Math.min(1, d[0]), d[1], Math.max(-4.5, Math.min(3.8, d[2]))], [1.3 * s * Math.min(1, c[0]), c[1], Math.max(-4.5, Math.min(3.8, c[2]))]]; k.quad(...(s > 0 ? P.reverse() : P), [0, -1, 0]) } }
  })
  // seen from above: the height at x and z, by going through the casting
  const at = (x, z) => { x = Math.abs(x); let best; for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < N; j++) for (const T of [[G[i][j], G[i + 1][j], G[i + 1][j + 1]], [G[i][j], G[i + 1][j + 1], G[i][j + 1]]]) { const [a, b, c] = T, d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u >= -.001 && v >= -.001 && u + v <= 1.001) { const y = u * a[1] + v * b[1] + (1 - u - v) * c[1]; if (best === undefined || y > best) best = y } } return best ?? deckA1(z) }
  const put = (k, x, z, fn, turn = 0, dy = 0) => { const e = .05, m = [at(x - e, z) - at(x + e, z), 2 * e, at(x, z - e) - at(x, z + e)]; A.on(k, [x, at(x, z) + .004 + dy, z], m, () => (turn ? k.at(0, 0, 0, fn, [0, turn, 0]) : fn()), [0, 0, 1]) }
  const wall = (s, y, z) => { let i = n - 2; while (i > 0 && half[i][0][1] < z) i--; const row = q => { const g = G[q]; for (let j = 0; j + 1 < N; j++) if (y <= g[j + 1][1] || j === N - 2) return [0, 1, 2].map(c => lerp(g[j][c], g[j + 1][c], (y - g[j][1]) / ((g[j + 1][1] - g[j][1]) || 1))) }, a = row(i), b = row(i + 1), t = (z - a[2]) / ((b[2] - a[2]) || 1); return [s * lerp(a[0], b[0], t), y, z] }
  // paint on the casting between two lines: a(v) is the z of its front edge, b(v) of its back edge, at the height v from the lower edge (0) to the roof (1); undefined: to the middle of the front or of the back
  const cover = (k, a, b, { m = 'panel', sides = [1, -1] } = {}) => painted(k, id, () => k.one(() => {
    A.begin(k, m); const row = (j, f, end) => { const z = f?.(j / (N - 1)); if (z === undefined) return end; for (let i = 0; i + 1 < n; i++) if (G[i + 1][j][2] <= z) return i + Math.max(0, Math.min(1, (G[i][j][2] - z) / ((G[i][j][2] - G[i + 1][j][2]) || 1))); return n - 1 }
    const P = (i, j, s) => { const a = Math.min(n - 2, Math.floor(i)), b = Math.min(N - 2, Math.floor(j)), t = i - a, u = j - b, L = A2 => A2[a][b].map((v, q) => lerp(lerp(v, A2[a + 1][b][q], t), lerp(A2[a][b + 1][q], A2[a + 1][b + 1][q], t), u)), p = L(G), q = L(M); return [[(p[0] + q[0] * .016) * s, p[1] + q[1] * .016, p[2] + q[2] * .016], [q[0] * s, q[1], q[2]]] }
    const clip = (Q, f) => { const o = []; Q.forEach((p, q) => { const r = Q[(q + 1) % Q.length], u = f(p), v = f(r); if (u >= 0) o.push(p); if (u * v < 0) o.push([lerp(p[0], r[0], u / (u - v)), lerp(p[1], r[1], u / (u - v))]) }); return o }
    for (const s of sides) for (let j = 0; j + 1 < N; j++) {
      const a0 = row(j, a, 0), a1 = row(j + 1, a, 0), b0 = row(j, b, n - 1), b1 = row(j + 1, b, n - 1)
      for (let i = Math.floor(Math.min(a0, a1)); i < Math.max(b0, b1) && i + 1 < n; i++) {
        let Q = clip([[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]], ([x, y]) => x - lerp(a0, a1, y)); if (Q.length > 2) Q = clip(Q, ([x, y]) => lerp(b0, b1, y) - x); if (Q.length < 3) continue
        const c = Q.map(([x, y]) => P(x, j + y, s)); if (s < 0) c.reverse(); for (let q = 1; q + 1 < c.length; q++) k.tri(c[0][0], c[q][0], c[q + 1][0], [c[0][1], c[q][1], c[q + 1][1]])
      }
    }
  }))
  return { at, put, wall, cover, id }
}
/** Where the front of a round turret is, at height y and x from its middle. */
const frontAt = (rows, y, x) => { let a = .1, b = 1.8; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; if (wallAt(rows, y, c) >= Math.abs(x)) a = c; else b = c } return a }
/**
 * The small shield of the first 75 mm turrets (M34), the part that stays: a cast plate bolted to the turret, with a swelling on each side of the gun; on the left the open slot of the machine gun. Draw it with the turret. at: the axis of the gun, [y, z]; rings: the hooks on top.
 */
export function shieldM34(k, { at: [y, z] = [.57, 1.3], cast = CAST75LOW, rings = true } = {}) {
  const X = [-.8, -.74, -.55, -.28, 0, .28, .55, .74, .8], cut = [.36, .44, .47, .47, .47, .47, .47, .44, .36], top = [.36, .44, .47, .3, .25, .3, .47, .44, .36], on = (x, v, d) => [x, y - .04 + v, frontAt(cast, y - .04 + v, x) + d]
  skin(k, X.map((x, i) => [[-cut[i], -.06], [-cut[i], .06], [-cut[i] * .4, .07], [top[i] * .4, .07], [top[i], .06], [top[i], -.06]].map(([v, d]) => on(x, v, d))), { soft: true })
  k.one(() => { for (const [x, v] of [[-.72, .3], [-.73, 0], [-.72, -.3], [.72, .3], [.73, 0], [.72, -.3], [-.52, .41], [.52, .41], ...[-.52, -.27, 0, .27, .52].map(x => [x, -.41])]) k.at(...on(x, v, .055), () => k.lathe([[.036, 0], [.03, .022], [0, .026]], { axis: 'z', n: 6 })) })
  k.mirror(() => k.at(0, y - .01, z + .09, () => k.lathe([[.44, .32], [.455, .36], [.45, .5], [.4, .62], [.28, .7], [.1, .735], [0, .74]], { axis: 'x', n: 20, soft: true })))
  k.at(.58, y + .02, z + .525, () => A.brick(k, .11, .34, .04, { m: 'ink' })); if (rings) k.mirror(() => k.at(.44, y + .42, z + .2, () => A.liftEye(k, .1), [0, PI / 2, 0]))
}
/** The gun of such a turret with the part of the shield that moves: a narrow round casting with a square collar. mg: the machine gun beside it. */
export function gunM34(k, { mg = true, tip = 3 } = {}) {
  k.lathe([[.3, -.33], [.5, -.32], [.55, -.27], [.55, .27], [.5, .32], [.3, .33]], { axis: 'x', n: 26, soft: true })
  A.on(k, [0, 0, .42], [0, 0, 1], () => k.plate(A.oblong(.5, .52, .14, 3), .42, { b: .05 })); k.lathe([[.21, .83], [.2, .9], [.17, .9]], { axis: 'z', n: 14 })
  if (mg) k.at(.58, .03, 0, () => { k.lathe([[.05, .3], [.05, .88], [.03, .9], [.03, 1.0], [0, 1.0]], { axis: 'z', n: 8, m: 'frame' }); k.one(() => { for (let i = 0; i < 5; i++) for (const a of [.6, 2.2, 4.1]) k.at(Math.sin(a) * .05, Math.cos(a) * .05, .56 + i * .068, () => A.brick(k, .02, .02, .03, { m: 'ink' })) }) })
  k.moving('recoil', [0, 0, .8], () => A.barrel(k, [[.6, .17], [1.3, .165], [1.35, .15], [tip, .122]]))
  return { mouth: [[0, 0, tip]] }
}
/** What is on the turret with the low bustle and that small shield: the ring with two half lids, two periscopes, the fan, the port in the left wall, the tall blade to aim by, the pot of the aerial, the low hooks at the back. mg(k): what stands on the bracket before the ring. bare: the blade, the bracket and the pot are taken off. */
export function fittingsLow(k, { mg, aerial = .9, bare = false } = {}) {
  const C = CAST75LOW; k.at(-.78, 1.15, -.46, () => A.splitHatch(k, { r: .84 })); fitted(k, C, { lamp: false, eyes: false, loader: [.84, .42, -.3], gunner: [-.82, .66, .24, .26] })
  if (!bare) k.at(-1.04, roofAt(C, 1.04, .3) - .05, .3, () => A.prism(k, [[-.1, 0], [.1, 0], [.05, .44], [-.05, .44]], { w: .05, b: 0, m: 'frame' })); k.at(-.02, 1.04, 1.0, () => A.liftEye(k, .13), [0, PI / 2, 0])
  k.mirror(() => A.on(k, [wallAt(C, .3, -1.35) - .02, .3, -1.35], [1, 0, -.6], () => A.liftEye(k, .12), [0, 0, 1]))
  // the pot of the aerial at the left end of the bustle
  if (!bare) { const y = roofAt(C, .74, -1.3); k.at(.74, 0, -1.3, () => boss(k, y + .1, .2)); k.at(.74, y + .1, -1.3, () => { k.lathe([[.2, 0], [.2, .03], [.15, .03], [.15, -.02]], { n: 14, hi: [1] }); k.lathe([[.15, .0], [0, .0]], { n: 12, m: 'ink' }); k.lathe([[.1, 0], [.07, .1], [.1, .18], [.05, .34], [0, .35]], { n: 9, m: 'rubber' }); if (aerial) k.at(0, .32, 0, () => k.rod(.016, aerial, { axis: 'y', n: 4, m: 'frame' })) }, [-.25, 0, 0]) }
  if (!bare) k.at(-.42, 1.2, .42, () => { A.brick(k, .2, .14, .26); k.lathe([[.08, 0], [.08, .2], [0, .2]], { n: 9 }); if (mg) k.at(0, .08, .02, () => mg(k)) })
}
/**
 * The machine gun in the bow of a cast hull: the casting swells into a short socket that looks forward, like the peak of a cap over the ball, with a seam around it; out of it comes the barrel in its jacket with round holes. Draw it on the slope, +Z down to the front; tilt: how steep the slope is there, so that the gun lies level (low: how far it hangs), gun: how long the barrel is, m: what the casting is painted with.
 */
export const bowMg = (k, { tilt = .59, r = .25, gun = .62, low = .07, m = 'main' } = {}) => {
  k.at(0, 0, .03, () => k.plate(A.oblong(.7, .62, .16, 3), .035, { b: .012, m }))
  k.at(0, .03, .05, () => {
    k.lathe([[r * .6, -.5], [r * 1.1, -.34], [r * 1.16, -.06], [r * 1.1, .05], [r * .9, .09]], { axis: 'z', n: 20, soft: true, m }); k.lathe([[r * .9, .088], [r * .5, .04]], { axis: 'z', n: 16, m: 'ink' })
    k.lathe([[r * .74, .04], [r * .7, .12], [r * .5, .2], [r * .24, .235]], { axis: 'z', n: 16, soft: true, m })
    k.lathe([[.05, .1], [.05, .2 + gun * .86], [.034, .21 + gun * .86], [.03, .2 + gun], [0, .2 + gun]], { axis: 'z', n: 8, m: 'frame' }); k.one(() => { for (let i = 0; i < 6; i++) for (const a of [0, 1.35, -1.35]) k.at(Math.sin(a) * .05, Math.cos(a) * .05, .3 + i * gun * .1, () => A.brick(k, .022, .022, .032, { m: 'ink' }), [0, 0, -a]) })
  }, [low - tilt, 0, 0])
}
/** The bow of such a hull. H: what castHull gives. m: what its mudguards are painted with. vision: the first hulls, with a slit to look through under a guard before each hatch, else a flat cover over a second periscope. */
export function bowA1(k, H, { m = 'main', siren: loud = true, gun = true, guards = true, vision = false } = {}) {
  k.at(0, 2.1, 4.06, () => { k.box(2.7, .09, .2, { b: .02, m }); flangeBolts(k) }, [.55, 0, 0])
  k.mirror(s => {
    k.at(.86, 0, 0, () => { A.prism(k, [[4.7, 1.22], [5.04, 1.1], [5.04, .96], [4.7, .86]], { w: .1, b: 0 }); k.at(0, 1.03, 4.97, () => A.shackle(k, { w: .2, l: .32, r: .055 }), [-1.35, 0, 0]) })
    H.put(k, 1.36, 3.36, () => { guardLite(k, .46, .42, .5); k.at(0, .02, -.02, () => lampLite(k, .13, .1), [-.6, 0, 0]) }); k.at(1.68, H.at(1.68, 3.22) - .03, 3.22, () => A.liftEye(k, .16), [0, PI / 2, 0])
    // the small hatch with its periscope, the flat cover of the second periscope before it
    k.at(.88, 3.27, 2.02, () => { ovalLite(k); k.at(0, .15, .16, () => A.periscope(k, { s: .95 })) }, [.11, .4, 0])
    if (vision) k.at(.86, 0, 0, () => { A.prism(k, [[2.5, 3.3, .3], [2.86, 3.22, .27], [2.97, 3.02, .27], [2.92, 2.86, .3], [2.5, 2.9, .34]], { b: .03 }); A.prism(k, [[2.84, 3.27], [3.1, 3.17], [3.13, 3.08], [3.02, 3.06], [2.86, 3.18]], { w: .5, b: .02 }); k.at(0, 2.985, 2.985, () => A.brick(k, .4, .05, .03, { m: 'ink' })); A.prism(k, [[2.9, 2.94], [3.09, 2.9], [3.12, 2.8], [2.94, 2.78]], { w: .52, b: .02 }) })
    else H.put(k, .86, 2.62, () => { k.plate(A.oblong(.46, .26, .05), .05, { b: .015 }); k.at(0, .05, -.1, () => A.brick(k, .36, .09, .05), [-.5, 0, 0]) })
    // the mudguard: it starts where the hull turns in, and falls to the front; its outer corner is cut off
    const y = 2.075; if (guards) {
      k.at(0, y, 0, () => k.plate([[2.25, 1.95], [2.25, 4.0], [1.37, 4.0], [1.37, 3.86], [1.72, 3.5], [2.0, 2.9]].map(([x, z]) => [x, z]), .045, { m, b: .01 })); sheet(k, [[1.37, y + .045, 4.0], [2.25, y + .045, 4.0], [2.25, y + .018, 4.18], [1.98, y - .03, 4.5], [1.37, y - .03, 4.5]], .045, { m }); k.at(1.84, y + .07, 3.98, () => A.brick(k, .78, .05, .05, { m }), [0, -.28, 0])
      k.at(1.36, 1.88, 4.1, () => A.brick(k, .05, .36, .66, { m }))
    }
    if (s > 0 && loud) k.at(1.88, y + .04, 3.72, () => siren(k))
  })
  // the fan of the fighting room, on the right only
  k.at(-1.56, H.at(-1.56, 2.5) - .01, 2.5, () => k.lathe([[.31, -.16], [.3, .03], [.27, .04], [.3, .05], [.3, .1], [.24, .15], [0, .17]], { n: 18, hi: [4] }), [.3, 0, .2])
  if (gun) H.put(k, -.84, 3.5, () => bowMg(k, { m }))
}
/** The engine deck and what lies on its shoulders. tools, cable: false leaves them out. late: that of 1944, with a round cap more. */
export function deckA1fit(k, H, { tools = true, cable = true, late = false } = {}) {
  const D = (x, z, fn, turn) => H.put(k, x, z, fn, turn), Y = (x, z, d = 0) => [x, H.at(x, z) + d, z]
  // the armoured edge round the opening for the air, its sides run out under the turret; inside it the lid on two hinges
  const wall = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), y = (deckA1(z0) + deckA1(z1)) / 2; k.at((x0 + x1) / 2, y + .07, (z0 + z1) / 2, () => k.box(.07, .25, l + .06, { b: .015 }), [(deckA1(z0) - deckA1(z1)) / l * (z1 > z0 ? 1 : -1), Math.atan2(x1 - x0, z1 - z0), 0]) }
  wall(-1.05, -2.62, 1.05, -2.62); wall(1.04, -2.61, 1.34, -1.7); wall(-1.04, -2.61, -1.34, -1.7)
  D(0, -2.12, () => k.plate(rect(2.1, .9), .02, { m: 'ink', b: 0 })); D(0, -2.14, () => { k.plate(A.oblong(1.66, .8, .05), .1, { b: .02 }); k.one(() => { for (const x of [-.55, .55]) k.at(x, .1, -.4, () => A.brick(k, .2, .07, .16)) }) })
  // the plate over the engine, hinged at its front edge, and the strip behind it
  D(0, -3.18, () => { k.plate(rect(2.54, .9, .04), .045, { b: .015 }); k.one(() => { for (const x of [-.65, .65]) { k.at(x, .05, .44, () => A.brick(k, .26, .08, .2)) } for (const x of [-1.14, 1.14]) for (const z of [-.36, .36]) k.at(x, .045, z, () => k.lathe([[.035, 0], [0, .02]], { n: 6 })) }); k.mirror(() => k.at(.95, .045, -.25, () => A.handle(k, .24, .08), [0, PI / 2, 0])) })
  D(0, -3.83, () => { k.plate(rect(2.54, .36, .04), .04, { b: .015 }); k.one(() => { for (let i = 0; i < 7; i++) k.at((i - 3) * .38, .04, -.12, () => k.lathe([[.032, 0], [0, .02]], { n: 6 })) }); if (late) k.at(.85, .03, .0, () => domeCap(k, .15)) })
  const lid = () => { k.lathe([[.17, 0], [.17, .06], [.14, .08], [0, .09]], { n: 12, hi: [1] }); k.one(() => { for (const z of [-.13, .13]) k.at(0, .07, z, () => A.brick(k, .34, .08, .09)) }) }
  k.mirror(() => { D(1.19, -2.52, lid); D(1.52, -2.3, lid); k.at(1.62, H.at(1.62, -3.56) - .02, -3.56, () => A.liftEye(k, .16), [0, PI / 2, 0]); D(1.66, -3.98, () => { k.plate(oval(.22, .33, 16), .03, { b: .01 }); k.at(0, .02, .03, () => k.lathe([[.27, 0], [.25, .12], [.16, .2], [0, .22]], { n: 14, soft: true })) }); D(1.86, -4.22, () => tailLamp(k)) })
  k.at(-1.5, H.at(-1.5, -1.5) - .01, -1.5, () => capLite(k, .26, .15), [-.06, 0, .12])
  if (tools) { D(-1.42, -3.1, () => A.tool(k, 'shovel', .82), PI); D(-1.66, -2.9, () => A.tool(k, 'axe', .72), PI); D(-1.88, -2.75, () => A.tool(k, 'bar', .8)) }
  // the towing cable: its eye lies on the nose, from there between lamp and hatch along the foot of the turret to the back corner
  if (cable) A.cable(k, [[.72, 1.2, 5.04], [.74, 1.62, 4.96], [.82, 2.04, 4.56], [.92, 2.26, 4.06], Y(1.06, 3.5, .05), Y(1.36, 2.8, .06), Y(1.72, 2.0, .06), Y(1.86, 1.1, .06), Y(1.9, .2, .06), Y(1.9, -.9, .06), Y(1.78, -2.0, .06), Y(1.5, -3.0, .08), Y(1.2, -3.7, .07), Y(1.0, -4.15, .07)], { r: .042, step: 2 })
}
/** The back: under the arched edge of the casting two doors on a strap between the air cleaners, the flat ends of the exhaust pipes; the crank on the casting itself; short mudguards. */
export function backA1(k, { crank = true, guards = true } = {}) {
  A.prism(k, [[-3.6, 2.3], [-3.6, .8], [-3.9, .8], [-4.22, 1.1], [-4.22, 2.3]], { w: 2.72, b: 0 })
  k.at(0, 1.6, -4.24, () => { k.mirror(() => { k.at(.37, 0, -.02, () => A.brick(k, .7, 1.02, .05)); k.one(() => { for (const y of [-.3, .22]) k.at(.72, y, -.05, () => A.brick(k, .2, .16, .09)) }); k.at(.12, .18, -.07, () => A.brick(k, .05, .2, .06)) }); k.at(0, 0, -.05, () => A.brick(k, .11, 1.0, .05)) })
  k.mirror(() => {
    k.at(.26, 2.19, -4.42, () => { A.brick(k, .36, .1, .5, { m: 'frame' }); k.at(0, 0, -.255, () => A.brick(k, .3, .055, .02, { m: 'ink' })) })
    k.at(1.06, 0, -4.4, () => { k.lathe([[0, 1.62], [.06, 1.64], [.08, 1.72], [.2, 1.78], [.23, 1.84], [.23, 2.3]], { n: 14, hi: [3] }); k.at(-.0, 1.99, -.235, () => A.brick(k, .36, .05, .03, { m: 'frame' })) })
    A.on(k, [.82, 1.02, -4.1], [0, -.35, -1], () => { A.brick(k, .22, .16, .2, { foot: true }); k.at(0, .14, 0, () => A.shackle(k, { w: .2, l: .32 })) })
    if (guards) for (const [a, b] of [[[2.01, -4.5], [1.98, -4.74]], [[1.98, -4.74], [1.8, -4.96]]]) sheet(k, [[1.34, ...a], [2.25, ...a], [2.25, ...b], [1.34, ...b]], .045); k.at(1.8, 2.02, -4.6, () => A.brick(k, .84, .05, .06))
  })
  if (crank) { k.one(() => { A.begin(k, 'main'); k.tube([[-.66, 2.66, -4.6], [.5, 2.66, -4.64]], .035, { n: 5, step: 1 }); k.tube([[.5, 2.68, -4.66], [.52, 2.32, -4.7], [.94, 2.32, -4.7]], .04, { n: 5, step: 1 }) }); k.at(.23, 2.38, -4.68, () => { A.brick(k, .05, .2, .08); k.lathe([[.06, -.03], [.11, -.03], [.11, .03], [.06, .03], [.06, -.03]], { axis: 'z', n: 10 }) }) } k.at(-1.45, 2.42, -4.64, () => A.brick(k, .14, .1, .08))
}
/** The ring for the turret, the floor and the lower sides of the cast hull. */
export const tubA1 = k => { A.prism(k, [[4.0, 2.1], [4.0, .76], [-3.7, .8], [-3.9, 2.1]], { w: 2.72, b: 0 }); k.lathe([[1.93, 3.12], [1.88, 3.3], [1.83, 3.33], [1.78, 3.33], [1.76, 3.28]], { n: 36, soft: true }) }
/** Letters that the numbers do not have, as strokes for wrapFigures. */
export const LETTERS = { E: [[[.95, .97], [.08, .97], [.08, .03], [.95, .03]], [[.08, .51], [.76, .51]]], T: [[[.02, .97], [.98, .97]], [[.5, .97], [.5, .02]]], N: [[[.06, .02], [.06, .97], [.94, .03], [.94, .98]]], I: [[[.5, .98], [.5, .02]]], Y: [[[.03, .98], [.5, .48], [.5, .02]], [[.5, .48], [.97, .98]]], W: [[[.02, .98], [.26, .03], [.5, .8], [.74, .03], [.98, .98]]], '-': [[[.15, .48], [.85, .48]]], M: [[[.04, .02], [.06, .97], [.5, .3], [.94, .97], [.96, .02]]] }

/** What the crew of a tank in Italy and Sicily laid on the engine deck: a dark roll across, two lighter ones and a large bag. */
const deckLoad = (k, H) => {
  k.at(.3, deckA1(-2.9) + .05, -2.96, () => A.bedroll(k, 1.35, .2, 'frame'), [0, .08, 0]); k.at(.52, deckA1(-3.4) + .03, -3.36, () => A.bedroll(k, .9, .16), [0, .06, 0])
  k.at(-.5, deckA1(-3.5) + .03, -3.5, () => { k.loft([[.44, .62, 0], [.5, .7, .1], [.5, .7, .3], [.42, .6, .42], [.2, .34, .46]].map(([w, l, y]) => ({ y, p: A.oblong(l * 1.3, w * 1.3, w * .5, 3) })), { m: 'trim' }); k.one(() => { for (const x of [-.22, .22]) k.at(x, .22, 0, () => A.brick(k, .06, .48, .67, { m: 'frame' })) }) }, [0, -.15, 0])
  // a sheet folded flat on the left shoulder, held by two straps
  const F = (x, z, d) => [x, H.at(x, z) + d, z]; skin(k, [-1.55, -1.75, -2.3, -2.85, -3.1, -3.25].map((z, i) => { const q = [.3, .9, 1, 1, .9, .3][i]; return [F(1.5, z, .0), F(1.54, z, .1 * q), F(1.68, z, .15 * q), F(1.86, z, .15 * q), F(1.98, z, .11 * q), F(2.04, z, .0)] }), { soft: true, m: 'trim' })
  for (const z of [-2.05, -2.75]) k.tube([F(1.48, z, .02), F(1.6, z, .17), F(1.82, z, .19), F(1.98, z, .15), F(2.07, z, .0)], .026, { n: 4, step: 1, m: 'frame' })
}
/** The gear with open spoked wheels and the toothed ring bolted on the sprocket. early: bogies with the roller on top, as the first M4A1 had them, else behind the bracket; disc: a closed idler. */
export const openGear = (rig, { face = 'chevron', early = true, disc = false } = {}) => {
  const c = [2.71, .285, -2.15], at = c.flatMap(q => [q + .725, q - .725]), r = .432, y = .59
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link: A.blockLink({ face }), sag: .014,
    road: [{ at, y, r, look: k => { lathX(k, [[r - .1, -.19], [r - .01, -.19], [r, .16], [r - .03, .19], [r - .1, .19]], { m: 'rubber', n: 17 }); A.spoked(k, r - .09, { x: [-.17, .17], rim: .06, spokes: 5, arm: .1, hub: .3, bolts: 0, dome: .03 }) } }],
    sprocket: { at: [4.27, 1.34], r: .5, look: k => plainSprocket(k, .26, { holes: true }) },
    idler: { at: [-4.13, 1.3], r: .47, look: k => { if (!disc) return A.spoked(k, .47, { x: [-.16, .16], rim: .08, spokes: 6, arm: .08, hub: .34, bolts: 0, dome: .1, back: false }); lathX(k, [[.42, -.17], [.47, -.17], [.47, .17], [.45, .18], [.41, .18], [.38, .12], [.17, .06], [.16, .14], [.12, .18], [0, .19]], { n: 20, hi: [3, 7] }); lathX(k, [[0, -.16], [.43, -.16]], { n: 12 }) } },
    rollers: { at: c.map(q => [q - (early ? 0 : .76), 1.56]), r: .18, look: k => lathX(k, [[0, -.18], [.18, -.18], [.18, .18], [.13, .18], [.11, .12], [.06, .12], [.05, .2], [0, .2]], { n: 12, hi: [1] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => A.springBogie(k, { early })); k.at(-.36, 1.3, -4.13, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}
/** The sheet-metal shields that British workshops and the factories hung along the tracks: a low strip on each side, a box with a slanting front over each sprocket. */
export function sandShields(k, { m = 'main', front = m } = {}) {
  k.mirror(() => {
    sheet(k, [[2.3, 2.09, 3.5], [2.3, 2.03, -4.55], [2.3, 1.68, -4.5], [2.3, 1.72, 3.5]], .04, { m }); k.one(() => { for (let i = 0; i < 9; i++) k.at(2.325, 2.0 + i * .006, -4.2 + i * .92, () => lathX(k, [[.028, 0], [0, .02]], { n: 5 })) })
    sheet(k, [[1.37, 2.15, 3.96], [2.3, 2.15, 3.96], [2.3, 2.15, 4.3], [1.37, 2.15, 4.3]], .045, { m: front }); sheet(k, [[1.37, 2.15, 4.3], [2.3, 2.15, 4.3], [2.3, 1.76, 5.04], [1.37, 1.76, 5.04]], .045, { m: front }); sheet(k, [[2.3, 2.15, 3.5], [2.3, 2.15, 4.3], [2.3, 1.76, 5.04], [2.3, 1.66, 3.5]], .04, { m: front }); sheet(k, [[1.38, 2.15, 4.3], [1.38, 1.76, 5.04], [1.38, 1.7, 4.3]], .04, { m: front })
  })
}
// M4A1 (75 mm) "Eternity" of E Company, 67th Armored Regiment, on the beach of Sicily, July 1943, built by Lima in September 1942: the hull cast in one piece with round shoulders and a long swelling before each small hatch, a bolted nose of three castings, open spoked wheels with the roller on top of each bogie, the small gun shield, a white ring star on the turret and dusty yellow fields over the olive. In British hands it is T145063 of the 9th Lancers before El Alamein, October 1942: sand with dark patches, and sand shields.
models['us-sherman-m4a1-75'] = { family: 'us-sherman', real: true, paint: { ...OLIVE, panel: '#96895f' }, paints: { uk: { main: '#b39e6c', frame: '#6d6144', panel: '#58553a', trim: '#8a7a50' } }, build(rig, u) {
  const us = u.army !== 'uk', light = us ? 'panel' : 'main', C = CAST75LOW
  openGear(rig, { face: us ? 'chevron' : 'flat' })
  rig.add('body', null, k => {
    boltedNose(k, light); const H = castHull(k); tubA1(k); bowA1(k, H, { m: light, guards: us, siren: us }); deckA1fit(k, H); backA1(k, { guards: us }); deckLoad(k, H)
    if (us) {
      const s = (v, l) => Math.sin(Math.min(1, v / l) * PI / 2)
      H.cover(k, undefined, v => 2.05 - 1.95 * s(v, .5) + Math.max(0, v - .5) * 2.1, { sides: [1] }); H.cover(k, undefined, v => 1.7 - 1.3 * s(v, .7) + Math.max(0, v - .7) * 3, { sides: [-1] })
      H.cover(k, v => -.5 - 2.6 * v - Math.max(0, v - .5) * 9, undefined, { sides: [1] }); H.cover(k, v => -1.3 - 1.4 * v - Math.max(0, v - .6) * 9, undefined, { sides: [-1] })
      wrapFigures(k, 'ETERNITY', .15, (a, b) => H.wall(1, 2.36 + b - a * .02, .36 - a), { wide: .1, w: .024, gap: .028, on: H.id, hand: LETTERS }); wrapFigures(k, 'T', .11, (a, b) => H.wall(1, 2.2 + b, .36 - a), { wide: .09, w: .024, on: H.id, hand: LETTERS })
      wrapFigures(k, 'W-3067858', .17, (a, b) => H.wall(1, 2.42 + b, -2.55 - a), { wide: .1, w: .026, gap: .035, on: H.id, hand: LETTERS, m: 'main' })
    } else {
      // dark patches: along the shoulder and down to the edge on the left, across the right side
      H.cover(k, v => (v < .36 ? -1.1 : v < .8 ? 2.5 - (v - .36) * 2 : -.4), v => (v < .8 ? -1.9 : -.4), { sides: [1] }); H.cover(k, v => 1.4 - v * 2.2, v => -.2 - v * 2.6, { sides: [-1] }); H.cover(k, v => (v > .7 ? 2.3 : 3.1 - v), v => 2.3, { sides: [-1] })
      sandShields(k, { front: 'panel' }); wrapFigures(k, 'T145063', .2, (a, b) => H.wall(1, 2.5 + b, -2.9 - a), { wide: .12, w: .03, gap: .04, on: H.id, hand: LETTERS, m: 'ink' })
    }
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => {
    turretLow(k); const on = k.piece; shieldM34(k); fittingsLow(k, { mg: k => k.at(0, 0, 0, () => A.browning(k, { h: .42, tip: .36 }), [0, .45, 0]) })
    const G = [0, PI / 2, PI, PI * 1.42], wall = (y, z) => (a, b) => [wallAt(C, y + b, z - a), y + b, z - a]
    // the right side with the swelling below the commander's ring: there the star sits further back, as on the other tank of the regiment that was photographed from the right
    const right = (a, b) => { const y = .56 + b, z = -.72 + a, R = .87 + Math.max(0, Math.min(1, (1.05 - y) / .4)) * .03, q = R * R - (z + .46) ** 2; return [-Math.max(wallAt(C, y, z), q > 0 ? .78 + Math.sqrt(q) : 0), y, z] }
    if (us) { ringStar(k, .42, wall(.56, .16), { on, gaps: G, tip: .64, rim: .7 }); ringStar(k, .42, right, { on, gaps: G, tip: .64, rim: .7 }); ringStar(k, .46, (a, b) => [.66 - a, roofAt(C, .66 - a, -.44 + b), -.44 + b], { on, gaps: G, tip: .64, rim: .74 }) } else {
      painted(k, on, () => A.shell(k, [[.52, 1.325, 1.725, -.073, .99, -1.8], ...C.filter(r => r[0] > .55)].map(r => A.slice(egg(r.map((v, i) => (i === 0 ? v + (r[0] > 1 ? .012 : 0) : i === 3 ? v : v + Math.sign(v) * .014))), r[0] + (r[0] > 1 ? .012 : 0))), { soft: true, m: 'panel' }))
      ringStar(k, .22, wall(.64, -1.36), { on, gaps: [0], rim: .8, star: false })
    }
  })
  rig.main = rig.add('main', g, k => gunM34(k))
  return { tur }
} }
/** The bow of the cast hull of 1944, with the large hatches, the folded travel lock and the nose in one piece. H: castHull(k, { late: true }). */
export function bowA1late(k, H, { shields = false } = {}) {
  castNose(k, NOSE47, [3.95, 1.45]); k.at(0, 2.1, 4.07, () => { k.box(2.7, .09, .2, { b: .02 }); flangeBolts(k) }, [.5, 0, 0])
  k.mirror(s => {
    A.on(k, [.86, 1.0, 4.58], [0, -.35, 1], () => { k.at(0, .05, .02, () => A.brick(k, .3, .14, .2)); k.at(0, .1, 0, () => A.shackle(k, { w: .22, l: .32 })) }); k.at(1.16, 1.06, 4.64, () => A.brick(k, .3, .035, .14))
    H.put(k, 1.4, 3.42, () => { A.lampGuard(k, .46, .44, .46); k.at(0, .02, -.03, () => lampLite(k, .14, .1), [-.76, 0, 0]) }); k.at(1.66, H.at(1.66, 3.06) - .03, 3.06, () => A.liftEye(k, .16), [0, PI / 2, 0])
    // the large hatch, hinged at its outer side, with its periscope and the holder of another one before it
    k.at(1.0, 3.3, 2.12, () => { k.plate(A.oblong(1.04, .96, .4, 3), .07, { b: .03 }); k.at(0, .06, 0, () => { k.plate(A.oblong(.88, .8, .34, 3), .07, { b: .03 }); k.at(0, .06, .08, () => A.periscope(k, { s: 1 }), [0, -.5, 0]); k.at(-.1, .06, -.24, () => A.handle(k)) }); k.at(.55, .09, -.05, () => A.brick(k, .16, .14, .34)) }, [.03, .1, -.03])
    k.at(.76, 3.27, 2.72, () => { k.plate(A.oblong(.52, .26, .06), .07, { b: .02 }); k.at(0, .05, .01, () => A.brick(k, .36, .07, .1, { m: 'ink' })) }, [.2, 0, 0])
  })
  if (!shields) k.mirror(() => { k.at(0, 2.06, 0, () => k.plate([[2.25, 1.95], [2.25, 4.06], [1.37, 4.06], [1.37, 3.86], [1.72, 3.5], [2.0, 2.9]], .04, { b: .01 })); k.at(1.84, 2.11, 3.84, () => A.brick(k, .78, .04, .05), [0, -.35, 0]) })
  H.put(k, .8, 3.56, () => { A.lampGuard(k, .36, .4, .42); k.at(0, .0, 0, () => siren(k), [-.76, 0, 0]) })
  k.at(0, 3.3, 1.86, () => airInlet(k, false)); k.at(-1.74, H.at(-1.74, 1.62) - .09, 1.62, () => k.lathe([[.31, -.1], [.3, .05], [.27, .06], [.3, .07], [.3, .11], [.24, .15], [0, .17]], { n: 18, hi: [4] }), [.03, 0, .3])
  H.put(k, -.85, 3.42, () => bowMg(k, { tilt: .76 })); H.put(k, -.02, 3.56, () => tallLock(k), PI)
}
/** Its engine deck: the open coaming, one plate on two hinges with the cap for the oil in a broken ring, narrow scoops at the corners, and the tools as its manual shows them. */
export function deckA1late(k, H, { tools = true, cable = true } = {}) {
  const D = (x, z, fn, turn) => H.put(k, x, z, fn, turn), Y = (x, z, d = 0) => [x, H.at(x, z) + d, z]
  const wall = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), y = (deckA1(z0) + deckA1(z1)) / 2; k.at((x0 + x1) / 2, y + .07, (z0 + z1) / 2, () => k.box(.07, .25, l + .06, { b: .015 }), [(deckA1(z0) - deckA1(z1)) / l * (z1 > z0 ? 1 : -1), Math.atan2(x1 - x0, z1 - z0), 0]) }
  wall(-1.0, -2.84, .8, -2.84); wall(.8, -2.84, 1.12, -2.5); wall(1.12, -2.5, 1.34, -1.8); wall(-1.0, -2.84, -1.34, -1.8); D(0, -2.3, () => k.plate(rect(2.0, 1.0), .02, { m: 'ink', b: 0 })); D(0, -2.3, () => { k.plate(A.oblong(1.56, .84, .05), .1, { b: .02 }); k.one(() => { for (const x of [-.55, .55]) k.at(x, .1, -.42, () => A.brick(k, .2, .07, .16)) }) })
  D(0, -3.58, () => { k.plate(rect(2.66, 1.08, .04), .045, { b: .015 }); k.one(() => { for (const x of [-.72, .72]) k.at(x, .05, .54, () => A.brick(k, .24, .08, .22)) }); k.at(-1.1, .045, -.34, () => A.handle(k, .24, .08)); k.at(.5, .045, .3, () => A.handle(k, .24, .08)); k.at(.98, .03, .18, () => { A.arc(k, [.27, .32], [0, .12], [.5, 5.6], { axis: 'y', n: 12 }); k.lathe([[.17, 0], [.17, .05], [.13, .08], [0, .09]], { n: 12, hi: [1] }); k.at(0, .09, 0, () => A.brick(k, .3, .06, .1)) }, [0, .8, 0]) })
  k.mirror(s => {
    D(1.58, -2.16, () => guardedCap(k, s)); k.at(1.62, H.at(1.62, -3.72) - .02, -3.72, () => A.liftEye(k, .15), [0, PI / 2, 0]); D(1.68, -4.2, () => { k.loft([{ y: 0, p: A.oblong(.24, .5, .11) }, { y: .1, p: A.oblong(.22, .44, .1) }, { y: .16, p: A.oblong(.1, .28, .05), hi: true }], {}) }); D(1.92, -4.3, () => tailLamp(k))
  })
  if (tools) { D(-1.96, -2.85, () => A.tool(k, 'bar', .95)); D(-1.62, -3.0, () => A.tool(k, 'axe', .72), PI); D(-1.8, -3.15, () => A.tool(k, 'pick', .6)); D(1.94, -2.7, () => A.tool(k, 'shovel', .8), PI); D(-.55, -4.32, () => A.tool(k, 'sledge', .8), PI / 2); D(.3, -4.22, () => A.tool(k, 'wrench', 1.2), PI / 2) }
  if (cable) A.cable(k, [[.72, 1.3, 4.9], [.76, 1.68, 4.82], [.86, 2.0, 4.5], [.96, 2.24, 4.06], Y(1.08, 3.5, .05), Y(1.34, 2.9, .06), Y(1.7, 2.0, .06), Y(1.86, 1.1, .06), Y(1.9, .2, .06), Y(1.9, -.9, .06), Y(1.86, -1.9, .06), Y(1.6, -3.0, .07), Y(1.48, -3.5, .07), Y(1.42, -4.0, .07)], { r: .042, step: 2 })
}
/** Its back: a plain deflector of slats under the arched edge, two doors below it, the folded rack for rolls and a holder for cleats at each corner. */
export function backA1late(k, { rack = true } = {}) {
  A.prism(k, [[-3.6, 2.3], [-3.6, .8], [-3.9, .8], [-4.22, 1.1], [-4.22, 2.3]], { w: 2.72, b: 0 })
  // nine slats between two cheeks
  k.at(0, 0, 0, () => { A.prism(k, [[-4.3, 2.2], [-4.56, 2.2], [-4.76, 1.5], [-4.3, 1.4]], { w: 1.66, b: 0, m: 'ink' }); k.one(() => { for (let i = 0; i < 9; i++) { const t = (i + .5) / 9; k.at(0, lerp(2.18, 1.5, t), lerp(-4.58, -4.79, t), () => A.brick(k, 1.68, .026, .12), [.55, 0, 0]) } }); k.mirror(() => k.at(.85, 0, 0, () => A.prism(k, [[-4.24, 2.25], [-4.64, 2.25], [-4.84, 1.5], [-4.78, 1.42], [-4.24, 1.36]], { w: .04, b: 0 }))) })
  k.mirror(() => {
    k.at(.37, 1.24, -4.24, () => A.brick(k, .7, .34, .05)); k.at(1.08, 0, -4.4, () => { k.lathe([[0, 1.62], [.06, 1.64], [.08, 1.72], [.2, 1.78], [.23, 1.84], [.23, 2.3]], { n: 14, hi: [3] }); k.at(0, 1.99, -.235, () => A.brick(k, .36, .05, .03, { m: 'frame' })) })
    A.on(k, [.86, 1.0, -4.1], [0, -.35, -1], () => { A.brick(k, .24, .16, .2, { foot: true }); k.at(0, .14, 0, () => A.shackle(k, { w: .2, l: .32 })) })
    k.at(1.8, 2.02, -4.64, () => A.brick(k, .84, .05, .08)); if (rack) k.at(1.78, 2.42, -4.62, () => k.at(0, 0, 0, () => trackHolder(k, { w: .6, h: .6 }), [-PI / 2, 0, 0]))
  })
  A.on(k, [0, 1.0, -4.1], [0, -.35, -1], () => { A.brick(k, .3, .16, .26, { foot: true }); k.tube([[0, .12, .06], [0, .3, .06], [0, .34, -.04], [0, .26, -.12]], .05, { n: 6, step: 2 }) })
  if (rack) k.at(0, 2.58, -4.62, () => rollRack(k, { w: 2.2, h: .34 }), [-PI / 2, 0, 0])
}
// M4A1 (76 mm) "Duke", number 13 of D Company, 66th Armored Regiment, Normandy, end of July 1944, built by the Pressed Steel Car Company in February 1944: the round cast hull of 1944 with two large hatches and a nose in one piece, the tall turret of the first kind without a fan at its back, a long gun without a brake, black blotches over the olive, and a rolled sheet, nets and a crate piled on the engine.
models['us-sherman-m4a1-76'] = { family: 'us-sherman', real: true, paint: { ...OLIVE, panel: '#47483a' }, build(rig, u) {
  openGear(rig, { early: false, disc: true })
  rig.add('body', null, k => {
    const H = castHull(k, { late: true }); tubA1(k); bowA1late(k, H); deckA1late(k, H); backA1late(k, { rack: false })
    const w = (a, b) => v => a + b * Math.sin(v * 7)
    H.cover(k, v => (v < .62 ? w(2.5, .25)(v) : 1), v => (v < .62 ? w(1.3, -.3)(v) : 1)); H.cover(k, v => (v > .2 && v < .8 ? w(-.1, .3)(v) : -.7), v => (v > .2 && v < .8 ? w(-1.3, -.25)(v) : -.7)); H.cover(k, v => (v < .5 ? w(-3.2, .2)(v) : -3.9), v => (v < .5 ? w(-4.2, .1)(v) : -3.9))
    const out = ([x, y, z]) => [x * 1.006, y, z]
    wrapFigures(k, 'USA 3070582', .2, (a, b) => out(H.wall(-1, 2.34 + b, -2.75 + a)), { wide: .1, w: .028, gap: .034, on: H.id })
    smallPrint(k, H.id, [[[-.07, .07]], [[-.07, .07]], [[-.07, .07]]], (a, b) => H.wall(-1, 2.5 + b, -.75 + a), { h: .04, gap: .07 })
    const back = (x, y) => (a, b) => [x - a, y + b, -4.655], own = { ...LETTERS, D: [[[.1, .02], [.1, .98], [.55, .98], [.95, .7], [.95, .3], [.55, .02], [.1, .02]]], '^': [[[.04, .02], [.5, .96], [.96, .02], [.04, .02]]] }
    wrapFigures(k, '2^ 66^', .14, back(.98, 2.375), { wide: .1, w: .024, gap: .03, hand: own, on: H.id }); wrapFigures(k, 'D13', .16, back(-1.02, 2.375), { wide: .1, w: .026, gap: .035, hand: own, on: H.id })
    k.at(-1.78, 2.44, -4.9, () => { A.brick(k, .66, .34, .03); const on = k.piece; wrapFigures(k, 'D13', .16, (a, b) => [-a, b, -.016], { wide: .1, w: .026, gap: .035, hand: own, on }) })
    dukeLoad(k, H)
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .56, 1.5])
  rig.add('turret', tur, k => { turret76(k); fittings76(k, { army: u.army, star: .42, vent: false, mast: .7 }); k.at(-.8, 1.22, -1.66, () => domeCap(k, .15)); k.at(1.28, .62, -1.98, () => gunSocket(k), [0, -.5, 0]); k.at(-.7, .7, -2.24, () => A.brick(k, .4, .08, .22)) })
  rig.main = rig.add('main', g, k => gun76(k, { round: true, bare: true, tip: 5.3 }))
  return { tur }
} }
/** What "Duke" carried: a great roll across the back, nets along both shoulders, a crate at the right corner and a pole. */
function dukeLoad(k, H) {
  // the rack of the back plate folded out, the roll lies on it
  k.at(0, 2.74, -4.82, () => { A.brick(k, 2.3, .05, .44); k.one(() => { for (const z of [-.2, .2]) k.at(0, .05, z, () => A.brick(k, 2.36, .1, .05)) }); k.mirror(() => k.at(1.17, .05, 0, () => A.brick(k, .05, .1, .46))) }); k.at(.45, 2.76, -4.68, () => A.bedroll(k, 2.3, .28), [0, .02, 0]); k.at(.1, deckA1(-3.5) + .05, -3.6, () => A.bedroll(k, 1.9, .17, 'frame'), [0, -.05, 0])
  // the nets: two long uneven bundles
  const bundle = (x, z0, z1, r, n) => { const P = []; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), q = i === 0 || i === n ? .4 : .88 + .14 * Math.sin(i * 2.3), c = [x + .05 * Math.sin(i * 1.7), H.at(x, z) + r * .55, z]; P.push(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * PI * 2, b = r * q * (1 + .12 * Math.sin(j * 2.1 + i)); return [c[0] + Math.sin(a) * b * 1.25, c[1] + Math.cos(a) * b * .8, c[2]] })) } skin(k, P, { m: 'frame', soft: true }) }
  bundle(-1.55, -1.5, -3.95, .3, 8); bundle(1.72, -2.9, -4.2, .26, 5)
  k.at(-1.66, 2.98, -4.36, () => { k.box(.86, .6, .36, { m: 'trim', b: .02 }); k.one(() => { for (const y of [-.1, .1]) k.at(0, y, -.185, () => A.brick(k, .84, .02, .02, { m: 'frame' })) }); k.one(() => { for (const x of [-.3, .3]) k.at(x, 0, -.19, () => A.brick(k, .07, .62, .03, { m: 'trim' })) }) })
  k.tube([[1.05, 2.3, -4.84], [-1.3, 2.58, -4.74]], .035, { n: 6, step: 1, m: 'trim' })
}
// Sherman with the T40 (M17) "Whizbang", 1944, as its manual shows it, on an M4A1 of the spring of 1942: a flat armoured box as wide as the hull on top of the turret, its two doors open on two rows of ten fat rockets, carried by a tall cover at each side and tilted by a strut from the gun; the round cast hull with a slit before each small hatch, a bolted nose and smooth rubber tracks.
models['us-sherman-whizbang'] = { family: 'us-sherman', real: true, paint: { ...OLIVE, glow: '#c9a53a' }, build(rig, u) {
  openGear(rig, { face: 'flat' })
  rig.add('body', null, k => {
    boltedNose(k); const H = castHull(k); tubA1(k); bowA1(k, H, { vision: true }); deckA1fit(k, H); backA1(k)
    for (const s of [1, -1]) ringStar(k, .42, (a, b) => H.wall(s, 2.56 + b, .5 - s * a), { on: H.id, ring: false })
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turretLow(k); shieldM34(k, { rings: false }); fittingsLow(k, { bare: true }) })
  rig.second = rig.add('secondary', g, k => { const m = gunM34(k); whizbangStrut(k); return m })
  rig.main = rig.add('main', tur, k => ({ mouth: whizbang(k) }))
  return { tur }
} }
/**
 * The launcher for twenty 7.2 inch rockets (T40, later M17) on a round 75 mm turret: an armoured box 2.67 m wide and long with its two doors open, the supports at both sides of the turret, the springs that balance it. y: how high its floor lies, z: where its trunnions are. Returns the mouths. Draw it with the turret.
 */
export function whizbang(k, { y = 1.66, z = -1.22 } = {}) {
  const W = 2.06, H = .88, zf = z + 2.78, zr = z - 1.3, L = zf - zr, zm = (zf + zr) / 2, n = 10, cw = (W * 2 - .1) / n, mouth = []
  k.at(0, y, 0, () => {
    // floor, sides and roof; on the roof pairs of angle irons across and the raised cover over the wires at the back
    k.at(0, .03, zm, () => k.box(W * 2, .06, L, { b: .01 })); k.mirror(() => k.at(W, H / 2, zm, () => k.box(.06, H + .04, L, { b: .01 }))); k.at(0, H - .03, zm + .16, () => A.brick(k, W * 2, .05, L - .34))
    k.one(() => { for (const q of [-2.02, -1.9, -.82, -.7, .74, .86]) k.at(0, H + .02, z + 1.6 + q * .98, () => A.brick(k, W * 2 - .02, .06, .05)) }); A.prism(k, [[zr + .02, H + .06], [zr + .02, H], [zr + .42, H - .04], [zr + .4, H]], { w: W * 2, b: 0 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .98, H + .0, zr + .44, () => A.brick(k, .2, .05, .1)) })
    // the front and the back: two rows of ten cells
    for (const [q, d] of [[zf, -1], [zr, 1]]) {
      k.at(0, H / 2, q + d * .42, () => A.brick(k, W * 2 - .06, H - .06, .02, { m: 'ink' }))
      k.one(() => { for (let i = 1; i < n; i++) k.at(-W + .05 + i * cw, H / 2, q + d * .22, () => A.brick(k, .03, H - .06, .42)); k.at(0, H / 2, q + d * .22, () => A.brick(k, W * 2 - .08, .03, .42)) })
    }
    // the rockets: round noses, a band, behind them the ring of the tail; the last cell of each row still shows its rails
    for (let i = 0; i < n; i++) for (const r of [0, 1]) { const x = -W + .05 + (i + .5) * cw, v = .06 + (H - .1) * (r + .5) / 2; mouth.push([x, y + v, zf + .05]); k.at(x, v, zf, () => { k.lathe([[.155, -.4], [.155, -.24], [.12, -.1], [0, -.04]], { axis: 'z', n: 8, soft: true }) }); k.at(x, v, zr, () => { k.lathe([[.14, .34], [.14, .12], [.1, .12], [.1, .34]], { axis: 'z', n: 8, m: 'frame' }); k.at(0, -.14, .06, () => A.brick(k, .2, .05, .12, { m: 'metal' })) }) }
    // the two doors, open, with the toothed sectors that make them move together
    k.at(0, H + .01, zf + .25, () => { k.box(W * 2 + .22, .06, .56, { b: .015 }); k.at(0, .05, -.18, () => A.brick(k, W * 2 - .5, .07, .07)) }, [.02, 0, 0]); k.at(0, .0, zf + .25, () => k.box(W * 2 + .22, .06, .56, { b: .015 }), [.04, 0, 0])
    const quarter = (s, c) => Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI / 2, r = i % 2 ? .405 : .43; return [zf + .05 + Math.cos(a) * r, c - s * Math.sin(a) * r] }).concat([[zf + .03, c]])
    k.mirror(() => { k.at(W - .02, 0, 0, () => { A.prism(k, quarter(1, H), { w: .035, b: 0 }); A.prism(k, quarter(-1, .02).reverse(), { w: .035, b: 0 }) }); k.one(() => { for (const v of [.1, H - .1]) k.at(W + .03, v, zf - .07, () => lathX(k, [[.06, 0], [.06, .03], [0, .035]], { n: 7 })) }) })
    // below: the two rails it slides off on, the armoured box for the hydraulics and the plate behind it
    k.mirror(() => k.at(1.72, 0, 0, () => { A.prism(k, [[z + .7, 0], [z + .55, -.2], [zf - .1, -.13], [zf, 0]], { w: .05, b: 0 }); A.prism(k, [[z - .32, 0], [z - .22, -.16], [z + .05, -.16], [z + .1, 0]], { w: .05, b: 0 }) })); k.at(.42, -.15, zf - .46, () => k.box(.86, .32, .62, { b: .02 })); k.at(.42, -.08, zf - 1.12, () => A.brick(k, .6, .04, .7), [.12, 0, 0])
    k.mirror(() => {
      // the trunnion with its nut, the long spring and the bracket it pulls on, the hooks to lift it by
      k.at(0, .3, z, () => { lathX(k, [[.09, W], [.09, W + .28], [.13, W + .28], [.13, W + .34], [0, W + .35]], { n: 10 }) }); k.at(W + .15, .17, 0, () => { k.lathe([[.05, z + .26], [.05, z + 2.0]], { axis: 'z', n: 7, m: 'metal' }); k.one(() => { for (let i = 0; i < 14; i++) k.lathe([[.06, z + .4 + i * .11], [.1, z + .44 + i * .11], [.06, z + .48 + i * .11]], { axis: 'z', n: 7, m: 'frame' }) }) })
      k.at(W + .03, .2, z + 2.02, () => { k.at(.12, 0, 0, () => A.brick(k, .24, .24, .05)); k.at(.02, .22, .02, () => A.prism(k, [[-.1, .26], [.0, .26], [.06, -.2], [-.5, -.2]], { w: .05, b: 0 })); k.at(.12, -.12, -.16, () => A.brick(k, .2, .04, .36)) })
      k.one(() => { for (const q of [zf - .5, zr + .42]) k.tube([[W + .03, H - .24, q], [W + .07, H - .2, q], [W + .07, H - .06, q + .03], [W + .05, H - .04, q + .1]], .03, { n: 5, step: 1 }) })
    })
  })
  // the supports: a tall armoured cover at each side of the turret, bent inwards below to the pin on the turret wall; the rollers on the roof
  k.mirror(() => {
    k.at(2.42, 1.42, z - .1, () => { k.box(.3, 1.5, .62, { b: .02 }); k.one(() => { for (const v of [-.6, .6]) for (const q of [-.22, .22]) k.at(.152, v, q, () => lathX(k, [[.03, 0], [0, .02]], { n: 6 })) }) })
    k.at(1.98, .78, z - .04, () => A.brick(k, .86, .2, .34)); k.at(1.56, .5, z - .04, () => A.brick(k, .14, .7, .32)); k.at(0, .32, z - .04, () => lathX(k, [[.1, .9], [.1, 1.72], [0, 1.73]], { n: 10 })); k.at(1.25, .74, z + .1, () => A.brick(k, .6, .07, .34))
    k.at(.98, 1.16, .3, () => { A.prism(k, [[-.16, -.1], [.16, -.1], [.07, .26], [-.07, .26]], { w: .07, b: 0 }); k.at(0, .24, 0, () => lathX(k, [[.08, -.04], [.08, .2], [0, .21]], { n: 9 })) })
  })
  return mouth
}
/** What ties that launcher to the gun: two arms and a collar round the barrel, and the strut in its armoured cover up to the floor of the launcher. y, z: where it ends. Draw it with the gun. */
export const whizbangStrut = (k, { y = 1.12, z = .42 } = {}) => {
  k.mirror(() => { k.at(.27, -.06, 1.1, () => A.brick(k, .07, .2, 1.3)); k.at(0, 0, 1.68, () => lathX(k, [[.07, .24], [.07, .46], [.1, .46], [.1, .5], [0, .5]], { n: 9 })) }); k.at(0, -.17, 1.1, () => A.brick(k, .6, .05, 1.3)); k.lathe([[.2, 1.56], [.28, 1.56], [.28, 1.8], [.2, 1.8]], { axis: 'z', n: 14, hi: [1] })
  const a = Math.atan2(1.68 - z, y - .05), l = Math.hypot(1.68 - z, y - .05); k.at(0, .05, 1.68, () => { k.at(0, l * .54, .05, () => k.box(.52, l * .92, .3, { b: .02 })); k.mirror(() => k.at(.3, .1, 0, () => A.brick(k, .06, .5, .24))); k.one(() => { for (const v of [.3, .6, .9, 1.2]) for (const x of [-.2, .2]) k.at(x, v, .2, () => k.lathe([[.03, 0], [0, .025]], { axis: 'z', n: 6 })) }) }, [-a, 0, 0])
}
