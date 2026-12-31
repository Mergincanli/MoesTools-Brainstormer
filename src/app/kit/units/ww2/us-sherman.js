// The Sherman family, from manuals of its time and museum pieces. z = 0 is the middle of the turret ring.
import { oval, rect } from '../../shape.js'
import { sheet } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'

export const models = {}
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t
/** Olive drab. trim is canvas and wood, panel the black patches of Normandy. */
export const OLIVE = { main: '#69683f', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// ---------------------------------------------------------------- what the welded Shermans share
/** How high the side plate reaches at z: level under the turret, falling to the back. */
const edge = z => (z > .2 ? 3.3 : 3.3 - (.2 - z) * .145)
/** The late welded hull with the smooth front plate at 47 degrees and large hatches. */
export function hull47(k) {
  // the cast nose over the gears: round in front, with its bolted flange on top
  A.prism(k, [[4.02, 2.16], [4.36, 2.02], [4.62, 1.74], [4.7, 1.4], [4.58, 1.06], [4.26, .82], [3.7, .76]], { w: 2.74, b: .05 })
  // the upper hull: front plate, roof, sides that fall to the back, the sloped back plate
  A.prism(k, [[2.78, 3.3], [4.06, 2.12], [3.6, 2.08], [-4.52, 2.02], [-4.72, 2.02], [-4.34, edge(-4.34)], [.2, 3.3]], { w: 4.45, b: .055 })
  // the tub between the tracks
  A.prism(k, [[4.0, 2.1], [4.0, .76], [-3.9, .8], [-4.45, 2.1]], { w: 2.72, b: 0 })
}
/** The nose, the lights, the bow gun, the drivers' hatches, tools, the deck of the M4A3. */
export function deck47(k, { army }) {
  const N = [0, .735, .678], front = (x, t, fn, up) => A.on(k, [x, 3.3 - t * 1.18, 2.78 + t * 1.28], N, fn, up)
  // the flange with its row of bolts, the towing shackles, the mudguards
  k.at(0, 2.16, 4.1, () => { k.box(2.7, .1, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .205, .05, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.55, 0, 0])
  k.mirror(() => {
    A.on(k, [.98, 1.12, 4.58], [0, -.1, 1], () => { k.at(0, .05, .02, () => A.brick(k, .3, .14, .22)); k.at(0, .08, 0, () => A.shackle(k, { w: .24, l: .34 })) })
    { const F = [[2.13, 3.96], [2.09, 4.4], [1.96, 4.72], [1.72, 4.93]]; for (let i = 0; i < 3; i++) sheet(k, [[1.36, ...F[i]], [2.2, ...F[i]], [2.2, ...F[i + 1]], [1.36, ...F[i + 1]]], .05) }
    // headlamps under their guards, and the stowed plugs
    front(1.66, .62, () => { A.lampGuard(k, .5, .46, .5) }); k.at(1.66, 2.55, 3.6, () => A.lamp(k, .15, { foot: .06, cover: false }))
    front(.95, .08, () => k.at(0, 0, .02, () => A.liftEye(k, .1), [0, PI / 2, 0]))
    // the drivers' hatches: large, turned a little outwards, a periscope in each
    k.at(1.06, 3.3, 1.96, () => { k.plate(A.oblong(.98, .86, .3), .09, { b: .03 }); k.at(0, .08, 0, () => { k.plate(A.oblong(.84, .72, .26), .06, { b: .03 }); k.at(.0, .05, .1, () => A.periscope(k, { s: 1 })); k.at(.0, .05, -.22, () => A.handle(k)) }); k.at(.52, .1, 0, () => A.brick(k, .14, .12, .4)) }, [0, .16, 0])
  })
  k.at(0, 3.3, 2.32, () => A.mushroom(k, .23, .13)); k.at(-1.86, 3.3, 1.2, () => A.mushroom(k, .2, .12)); k.at(1.86, 3.3, 1.2, () => A.mushroom(k, .2, .12))
  // the gun in the bow on the right, the travel lock of the main gun in the middle
  front(-.96, .5, () => A.ballMount(k, { r: .31, gun: .6, lean: .78 })); front(0, .74, () => { for (const s of [1, -1]) A.prism(k, [[-.1, 0], [.1, 0], [.05, .5], [-.05, .5]].map(([a, b]) => [a, b]), { w: .06, b: 0 }); k.tube([[-.22, .02, .02], [-.12, .4, .02], [-.15, .52, .02]], .035, { n: 5, step: 2, m: 'main' }); k.tube([[.22, .02, .02], [.12, .4, .02], [.15, .52, .02]], .035, { n: 5, step: 2, m: 'main' }) })
  // the engine deck of the A3: two large doors of slats, all across, and a plate behind them
  const F = Math.atan(.145), D = (x, z, fn) => k.at(x, edge(z) + .01, z, fn, [-F, 0, 0])
  k.mirror(() => { D(.58, -2.66, () => { A.louvre(k, 1.1, 1.72, { n: 11, cross: 2, rim: .1 }); k.at(.4, .06, .62, () => A.handle(k)); k.at(.4, .06, -.62, () => A.handle(k)); k.one(() => { for (const z of [-.5, .5]) k.at(.56, .06, z, () => A.brick(k, .2, .08, .16)) }) }); D(.56, -3.94, () => { k.plate(rect(1.1, .66, .05), .05, { b: .02 }); k.at(0, .05, 0, () => A.handle(k)) }) })
  // caps, tools and the cable on the sides of the deck
  k.mirror(s => { D(1.55, -1.72, () => A.roundHatch(k, .17, { grip: false, hinge: null })); D(1.64, -4.06, () => { k.at(0, .1, 0, () => A.brick(k, .14, .15, .16)); k.at(0, .11, -.09, () => A.brick(k, .09, .07, .03, { m: 'ink' })); k.at(0, 0, -.04, () => A.handle(k, .36, .3)) }); k.at(2.0, edge(-3.7), -3.7, () => A.liftEye(k, .15), [0, PI / 2, 0]) })
  D(-1.98, -.9, () => A.tool(k, 'bar', .8)); D(-1.78, -2.6, () => A.tool(k, 'shovel', .9)); D(-1.48, -2.8, () => A.tool(k, 'axe', .9)); D(1.5, -2.9, () => A.tool(k, 'sledge', .9))
  { const y = z => edge(z) + .07; A.cable(k, [[1.94, y(.5), .5], [1.97, y(0), 0], [1.96, y(-1), -1], [1.88, y(-2.4), -2.4], [1.95, y(-3.2), -3.2]], { r: .045, step: 2 }) }
  // the back plate, and the pipes of the exhaust with their deflector
  const B = [0, -.29, -.957], back = (x, y, fn, up) => A.on(k, [x, y, -4.34 - (edge(-4.34) - y) * .6], [0, -.52, -.86], fn, up)
  back(0, 2.42, () => A.tool(k, 'wrench', 1.1), [1, 0, 0]); for (const s of [1, -1]) k.at(s * 1.78, 0, 0, () => { sheet(k, [[-.42, 2.1, -4.66], [.42, 2.1, -4.66], [.42, 1.66, -5.0], [-.42, 1.66, -5.0]], .05) })
  k.mirror(() => { k.at(.42, 1.72, -4.42, () => k.lathe([[0, 0], [.15, 0], [.15, .36], [.12, .36], [.12, .1]].map(([a, b]) => [a, -b]).reverse(), { axis: 'z', n: 10, m: 'frame' })); A.on(k, [1.1, 1.3, -4.2], [0, -.1, -1], () => { A.brick(k, .28, .2, .22, { foot: true }); k.at(0, .16, 0, () => A.shackle(k, { w: .22, l: .32 })) }) })
  k.at(0, 1.62, -4.6, () => k.box(1.5, .08, .5, { b: .02 }), [-.35, 0, 0])
}
/** The cast 75 mm turret: egg-shaped from above, with a bustle for the radio. */
export function turret75(k) {
  k.lathe([[1.5, -.02], [1.5, .1]], { n: 26, m: 'frame' })
  A.shell(k, CAST75.map(row => A.slice(egg(row), row[0])), { soft: true })
}
/** Slices of the 75 mm turret: [y, front, half width, z of the widest place, half width of the bustle, its back]. */
const CAST75 = [[.08, 1.34, 1.56, .1, .8, -1.86], [.24, 1.42, 1.78, .06, .94, -2.02], [.55, 1.42, 1.86, .02, 1.0, -2.08], [.8, 1.32, 1.82, -.04, .98, -2.06], [1.02, 1.12, 1.66, -.1, .9, -1.96], [1.17, .84, 1.4, -.16, .76, -1.78], [1.25, .5, 1.06, -.22, .58, -1.5]]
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
/** Its hatches and what hangs on it. */
export function fittings75(k, { army }) {
  k.at(-.72, 1.16, -.5, () => A.visionCupola(k, { r: .84 })); k.at(.74, 1.2, -.42, () => A.ovalHatch(k, { w: .64, l: .96 }), [0, .15, -.12]); k.at(0, 1.19, .52, () => A.mushroom(k, .25, .14)); k.at(.62, 1.13, .5, () => A.periscope(k, { s: 1.05 }), [0, .1, -.08]); k.at(-.62, 1.15, .62, () => A.periscope(k, { s: 1.05, turning: false }))
  // the sight vane in front of the commander, eyes to lift it by, the lamp, the foot of the aerial
  k.at(-.74, 1.13, .44, () => A.brick(k, .05, .16, .16, { foot: true, m: 'frame' })); k.mirror(() => { A.on(k, [1.5, .96, .5], [1, .55, .4], () => A.liftEye(k, .13), [0, .4, 1]) }); k.at(0, .98, -1.92, () => A.liftEye(k, .12), [-.6, 0, 0])
  k.at(.5, 1.0, -1.72, () => A.aerial(k, .8)); k.at(.98, 1.16, .02, () => { k.lathe([[.07, 0], [.05, .1], [0, .1]], { n: 7 }); k.at(0, -.04, 0, () => A.lamp(k, .13, { foot: .1, cover: false })) })
  // the port in the left wall
  A.on(k, [1.62, .62, -.82], [1, 0, -.42], () => { k.plate(A.oblong(.44, .4, .1), .1, { b: .035 }); k.at(0, .09, .17, () => A.brick(k, .34, .1, .08)) })
  // stowed on the bustle: a rolled sheet in its straps
  k.at(0, .44, -2.12, () => A.bedroll(k, 1.5, .2)); k.mirror(() => k.at(.4, .46, -2.08, () => A.brick(k, .07, .1, .3, { m: 'frame' })))
  // the stars
  for (const x of [1, -1]) A.wrapMark(k, army, .42, (u, v) => [x * wallAt(CAST75, .56 + v, .1 + u), .56 + v, .1 + u])
  // the heavy machine gun behind the hatches
  k.at(0, 1.16, -1.08, () => A.browning(k, { h: .42 }), [0, .0, 0])
}
/** The 75 mm gun M3 in its wide shield: a short, plain barrel. */
export function gun75(k) {
  A.shermanMantlet(k, { w: 2.16, h: .96 })
  let tip = 0; k.moving('recoil', [0, 0, .8], () => { A.barrel(k, [[.6, .205], [1.5, .19], [1.62, .16], [2.88, .125], [2.9, .135], [3.0, .135]]); tip = 3 })
  return { mouth: [[0, 0, tip]] }
}
// M4A3 (75 mm), 1944: smooth front plate at 47 degrees with two large hatches, a rounded cast nose, a high hull whose side falls to the back, three sprung bogies a side, a round cast turret and a short plain gun; olive with white stars.
models['us-sherman-m4a3-75'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  A.shermanGear(rig, { face: 'chevron' })
  rig.add('body', null, k => { hull47(k); deck47(k, o); k.mirror(() => A.on(k, [2.225, 2.72, .9], [1, 0, 0], () => k.at(0, .01, 0, () => mark(k, o.army, .44)))) })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turret75(k); fittings75(k, o) })
  rig.main = rig.add('main', g, k => gun75(k))
  return { tur }
} }
