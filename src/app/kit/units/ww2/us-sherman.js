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
const NOSE47 = [[3.75, 2.14], [4.12, 2.1], [4.42, 1.98], [4.64, 1.74], [4.73, 1.44], [4.68, 1.14], [4.49, .9], [4.18, .77], [3.6, .76]]
/** The late welded hull with the smooth front plate at 47 degrees and large hatches. */
export function hull47(k) {
  castNose(k, NOSE47, [3.95, 1.45])
  // the upper hull: front plate, roof, side plates that fall to the back, the level deck between its shoulders, the steep back plate that reaches lower between the tracks
  k.one(() => { A.prism(k, [[2.78, 3.3], [4.06, 2.12], [3.6, 2.08], [-4.6, 2.02], [-4.842, 2.02], [-4.684, edge(-4.684)], [.2, 3.3]], { w: 4.45, b: .055 }); TOP47.lid(k); A.prism(k, [[-4.2, 2.08], [-4.826, 2.08], [-4.93, 1.7], [-4.84, 1.7], [-4.2, 2.0]], { w: 2.74, b: .03 }) })
  // the tub between the tracks
  A.prism(k, [[4.0, 2.1], [4.0, .76], [-3.95, .8], [-4.5, 2.1]], { w: 2.72, b: 0 }); shieldStrip(k, -.34, 8.7)
}
/** The outlet of the V8 below the back plate, all across between the tracks. grille: the hinged one of fine bars of the last ones, else the fixed vanes in three parts. */
export function exhaustVanes(k, { grille = false } = {}) {
  k.at(0, 1.44, -4.5, () => A.brick(k, 2.6, .5, .1, { m: 'ink' })); const bar = (x, y, z, w, h, d, t) => k.at(x, y, z, () => A.brick(k, w, h, d), [t, 0, 0])
  if (grille) { k.one(() => { for (const s of [1, -1]) { for (let i = 0; i < 5; i++) bar(s * .66, 1.63 - i * .094, -4.94 + i * .035, 1.26, .034, .1, 0); for (let i = 0; i < 4; i++) bar(s * (.08 + i * .39), 1.44, -4.87, .05, .46, .09, -.35) } }); k.one(() => { for (const x of [-1.05, -.12, .12, 1.05]) k.at(x, 1.74, -4.97, () => A.brick(k, .13, .16, .08)) }); return }
  k.one(() => { for (let i = 0; i < 3; i++) bar(0, 1.6 - i * .17, -4.78 + i * .03, 2.62, .05, .34, .5); for (const x of [-.44, .44]) k.at(x, 0, 0, () => A.prism(k, [[-4.5, 1.68], [-4.93, 1.68], [-4.95, 1.5], [-4.8, 1.18], [-4.5, 1.18]], { w: .06, b: 0 })) })
  k.mirror(() => k.at(1.34, 0, 0, () => A.prism(k, [[-4.3, 1.86], [-4.94, 1.74], [-4.98, 1.52], [-4.86, 1.2], [-4.6, 1.1], [-4.3, 1.2]], { w: .07, b: .02 })))
}
/** The nose, the lights, the bow gun, the drivers' hatches, tools, the deck and the back of the M4A3. */
export function deck47(k, { late = false } = {}) {
  const T = TOP47, N = [0, .735, .678], front = (x, t, fn, up) => A.on(k, [x, 3.3 - t * 1.18, 2.78 + t * 1.28], N, fn, up), D = (x, z, fn, turn) => T.put(k, x, z, fn, turn)
  // the flange with its row of bolts, the towing shackles, the mudguards
  k.at(0, 2.16, 4.1, () => { k.box(2.7, .1, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .205, .05, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.55, 0, 0])
  k.mirror(s => {
    A.on(k, [.86, 1.0, 4.58], [0, -.35, 1], () => { k.at(0, .05, .02, () => A.brick(k, .3, .14, .2)); k.at(0, .1, 0, () => A.shackle(k, { w: .22, l: .32 })) })
    { const F = [[2.13, 3.96], [2.09, 4.4], [1.96, 4.72], [1.72, 4.93]]; for (let i = 0; i < 3; i++) sheet(k, [[1.36, ...F[i]], [2.2, ...F[i]], [2.2, ...F[i + 1]], [1.36, ...F[i + 1]]], .05) }
    // the headlamp and, on the left, the siren beside it, each under its guard; the hooks to lift the hull by
    front(1.7, .62, () => A.lampGuard(k, .5, .46, .5)); k.at(1.7, 2.55, 3.6, () => A.lamp(k, .15, { foot: .06, cover: false })); front(2.03, .4, () => frontHook(k))
    if (s > 0) { front(1.17, .62, () => A.lampGuard(k, .42, .42, .44)); k.at(1.17, 2.55, 3.58, () => siren(k)) }
    // the drivers' hatches: large, turned a little outwards, a periscope in each, another one in the roof before each
    k.at(1.06, 3.3, 1.96, () => { k.plate(A.oblong(.98, .86, .3), .09, { b: .03 }); k.at(0, .08, 0, () => { k.plate(A.oblong(.84, .72, .26), .06, { b: .03 }); k.at(.0, .05, .1, () => A.periscope(k, { s: 1 })); k.at(.0, .05, -.22, () => A.handle(k)) }); k.at(.52, .1, 0, () => A.brick(k, .14, .12, .4)) }, [0, .16, 0])
    k.at(.34, 3.3, 2.52, () => A.periscope(k, { s: .85, turning: false }))
  })
  // the fan of the fighting room: only on the right
  k.at(-1.8, 3.3, 1.55, () => A.mushroom(k, .26, .13))
  // the gun in the bow on the right, the travel lock of the main gun in the middle
  front(-.96, .5, () => A.ballMount(k, { r: .31, gun: .6, lean: .78 })); front(0, .56, () => travelLock(k))
  // the engine deck: a fixed plate below the bustle, two large doors of bars that run fore and aft, a plate behind them with the long tools across it
  D(0, -2.2, () => k.plate(rect(2.6, .56, .04), .04, { b: .015 })); D(0, -4.16, () => { k.plate(rect(2.6, .74, .04), .05, { b: .02 }); if (!late) { k.at(0, .05, .15, () => A.tool(k, 'bar', .95), [0, PI / 2, 0]); k.at(.1, .05, -.13, () => A.tool(k, 'sledge', 1.05), [0, -PI / 2, 0]) } })
  k.mirror(() => D(.655, -3.13, () => { k.at(0, 0, 0, () => A.louvre(k, 1.24, 1.27, { n: 11, cross: 2, rim: .1 }), [0, PI / 2, 0]); k.at(.1, .06, -.54, () => A.handle(k)); k.one(() => { for (const z of [-.4, .4]) k.at(.62, .06, z, () => A.brick(k, .2, .08, .16)) }) }))
  // on the shoulders: the caps of the tanks, eyes to lift the back by, the tail lights; tools on the right, the towing cable from the nose along the left
  k.mirror(() => { D(1.62, -2.12, () => fillerCap(k)); D(1.88, -3.98, () => A.liftEye(k, .18), PI / 2); D(1.92, -4.5, () => tailLamp(k)) })
  D(-1.98, -1.1, () => A.tool(k, 'bar', .85)); D(-1.96, -3.15, () => A.tool(k, 'shovel', .9)); D(-1.62, -3.2, () => A.tool(k, 'axe', .9))
  { const P = (x, t) => [x, 3.3 - t * 1.18 + .05, 2.78 + t * 1.28 + .05], Y = (x, z) => [x, T.y(x, z) + .06, z]; A.cable(k, [P(.62, .74), P(.74, .44), P(1.2, .18), [1.62, 3.37, 2.5], [1.8, 3.36, 1.5], Y(1.98, .4), Y(2.0, -.8), Y(1.98, -2.2), Y(1.94, -3.3)], { r: .045, step: 2 }) }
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
function fitted(k, cast, { port = true } = {}) {
  roofed(k, cast, 0, .46, () => A.mushroom(k, .26, .15), undefined, -.03); roofed(k, cast, 1.02, .34, () => A.periscope(k, { s: 1.05 }), [.1, 0, -.12]); roofed(k, cast, -.9, .72, () => { k.plate(A.oblong(.44, .26, .12), .05, { b: .015 }); A.periscope(k, { s: 1.05, turning: false }) }, [.2, 0, .1])
  // the sight vane in front of the commander, the lamp to search with
  roofed(k, cast, -.42, .74, () => A.brick(k, .05, .2, .2, { foot: true, m: 'frame' })); roofed(k, cast, .14, -1.12, () => { k.lathe([[.06, 0], [.05, .1], [0, .1]], { n: 7 }); k.at(0, -.02, 0, () => lampLite(k, .14, .1)) })
  k.mirror(() => { A.on(k, [wallAt(cast, .9, .72) - .02, .9, .72], [1, .5, .6], () => A.liftEye(k, .13), [0, .4, 1]); A.on(k, [wallAt(cast, .56, -1.35) - .01, .56, -1.35], [1, 0, -.5], () => A.liftEye(k, .15), [0, 0, 1]) })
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
/** Its hatches and what hangs on it. split: the loader has the large ring with two half lids (1944), else the small oval one. star: the size of the star on its sides, 0: none. */
export function fittings76(k, { army, split = true, star = .42, mg = true } = {}) {
  k.at(-.88, 1.28, -.42, () => A.visionCupola(k, { r: .83 })); split ? k.at(.86, 1.25, -.38, () => A.splitHatch(k, { r: .82 }), [0, .12, -.04]) : k.at(.8, 1.31, -.4, () => A.ovalHatch(k, { w: .62, l: .94 }), [0, .5, -.08])
  // periscopes, the sight vane, the mouth of the smoke mortar at the left front
  k.at(.72, 1.2, .82, () => A.periscope(k, { s: 1.05 }), [.26, 0, -.1]); k.at(-.92, 1.19, .8, () => { k.plate(A.oblong(.46, .27, .12), .05, { b: .015 }); A.periscope(k, { s: 1.05, turning: false }) }, [.26, 0, .1]); k.at(-.5, 1.24, .74, () => A.brick(k, .05, .2, .2, { foot: true, m: 'frame' }))
  k.at(1.06, 1.12, 1.0, () => { k.lathe([[.12, -.06], [.12, .07], [.075, .08]], { n: 10, hi: [1] }); k.lathe([[.075, .078], [0, .02]], { n: 8, m: 'ink' }) }, [.35, 0, -.25])
  // eyes to lift it by: two on the front corners, two at the back
  k.mirror(() => { A.on(k, [sideAt(CAST76, box76, .92, 1.0), .92, 1.0], [.9, .2, .5], () => A.liftEye(k, .13), [0, .3, 1]); A.on(k, [sideAt(CAST76, box76, .92, -1.62) - .02, .92, -1.62], [1, .1, -.3], () => A.liftEye(k, .15), [0, .3, 1]) })
  // the armoured hood of the fan at the back, the foot of the aerial, the post of the machine gun
  A.prism(k, [[-2.14, .42], [-2.44, .5], [-2.5, .62], [-2.5, .86], [-2.4, 1.0], [-2.14, 1.06]], { w: .56, b: .05 }); k.at(0, .48, -2.36, () => A.brick(k, .4, .05, .16, { m: 'ink' }))
  k.at(-.8, 1.22, -1.66, () => mastBase(k)); if (mg) k.at(.04, 1.3, -1.16, () => A.browning(k, { h: .36 }))
  // the port in the left wall
  { const x = sideAt(CAST76, box76, .66, -.86); A.on(k, [x, .66, -.86], [1, .06, -.2], () => { k.plate(A.oblong(.54, .56, .1), .09, { b: .035 }); k.at(0, .08, 0, () => k.plate(A.oblong(.4, .42, .08), .06, { b: .025 })); k.at(0, .1, .27, () => A.brick(k, .4, .1, .08)) }) }
  if (star) for (const x of [1, -1]) A.wrapMark(k, army, star, (u, v) => [x * sideAt(CAST76, box76, .6 + v, .24 + u), .6 + v, .24 + u])
}
/** The 76 mm gun M1 in its square shield, the sight on the right and the machine gun on the left. brake: the two-chambered one of 1945, else only the ring on its thread. */
export function gun76(k, { brake = false, tip = 5.62 } = {}) {
  A.on(k, [0, .06, .08], [0, 0, 1], () => { k.plate(A.oblong(2.16, 1.06, .2), .1, { b: .03 }); k.plate(A.oblong(2.04, .96, .2, 3), .36, { b: .1 }) })
  k.lathe([[.47, .38], [.42, .48], [.31, .6], [.27, .68], [.26, .86], [.2, .89]], { axis: 'z', n: 18, hi: [4] })
  k.at(-.68, .24, .41, () => { k.lathe([[.13, 0], [.12, .03], [.08, .035]], { axis: 'z', n: 12 }); k.lathe([[.085, .036], [0, .036]], { axis: 'z', n: 10, m: 'ink' }) }); k.at(.6, .1, .41, () => { k.lathe([[.13, 0], [.11, .06], [.06, .07]], { axis: 'z', n: 12 }); k.lathe([[.045, .04], [.045, .24], [0, .24]], { axis: 'z', n: 7, m: 'frame' }) })
  k.mirror(() => { for (const y of [.42, -.3]) k.at(.9, y, .4, () => k.lathe([[.05, 0], [0, .06]], { axis: 'z', n: 5 })); k.at(.7, .54, .3, () => A.liftEye(k, .1)) })
  k.moving('recoil', [0, 0, .8], () => { const s = [[.8, .165], [1.4, .16], [1.46, .15], [tip - 1.4, .122], [tip - .3, .108]]; if (brake) { A.barrel(k, s, { open: false }); tip = A.brake(k, tip - .3, .108, { R: .21, l: .74 }) } else A.barrel(k, [...s, [tip - .28, .13], [tip, .13]]) })
  return { mouth: [[0, 0, tip]] }
}
// M4A3(76)W, 1944, on the narrow track: the hull of the late M4A3 with the tall square-faced turret whose bustle hangs far out over the engine, and a long, bare gun that reaches well past the nose.
models['us-sherman-m4a3-76'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  A.shermanGear(rig, { face: 'steel' })
  rig.add('body', null, k => {
    hull47(k); deck47(k, { late: true }); k.mirror(() => A.on(k, [2.225, 2.72, .9], [1, 0, 0], () => k.at(0, .01, 0, () => mark(k, o.army, .44))))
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
export function boltedNose(k) {
  skin(k, [1.02, -1.02].map(x => NOSE.map(([z, y]) => [x, y, z])), { soft: true }); const c = [4.1, 1.42], F = NOSE.map(([z, y]) => { const l = Math.hypot(z - c[0], y - c[1]); return [lerp(c[0], z, 1 + .075 / l), lerp(c[1], y, 1 + .075 / l)] })
  k.mirror(() => {
    k.at(0, 1.3, 4.36, () => k.lathe([[.6, .92], [.67, .98], [.67, 1.27], [.6, 1.36], [0, 1.38]], { axis: 'x', n: 20, soft: true }))
    k.at(.52, 0, 0, () => { A.prism(k, F, { w: .12, b: 0 }); k.one(() => { for (let i = 1; i + 2 < F.length; i++) for (const t of [.5]) for (const s of [1, -1]) k.at(s * .06, lerp(F[i][1], F[i + 1][1], t) - (lerp(F[i][1], F[i + 1][1], t) - c[1]) * .06, lerp(F[i][0], F[i + 1][0], t) - (lerp(F[i][0], F[i + 1][0], t) - c[0]) * .06, () => k.lathe([[.045, 0], [0, s * .07]].sort((a, b) => a[1] - b[1]), { axis: 'x', n: 4 })) }) })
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
  k.at(0, 2.13, 4.07, () => { k.box(2.7, .1, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .205, .05, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.55, 0, 0])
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
