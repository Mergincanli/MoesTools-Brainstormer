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
  k.at(-.74, 1.29, -.5, () => A.visionCupola(k, { r: .82 })); split ? k.at(.74, 1.27, -.34, () => A.splitHatch(k, { r: .74 }), [0, .12, -.05]) : k.at(.74, 1.32, -.4, () => A.ovalHatch(k, { w: .62, l: .94 }), [0, .12, -.08])
  k.at(-.56, 1.24, .62, () => A.periscope(k, { s: 1.1, turning: false }), [.24, 0, 0]); k.at(.5, 1.24, .66, () => A.periscope(k, { s: 1.05 }), [.24, 0, 0]); k.at(-.98, 1.24, .4, () => A.brick(k, .05, .2, .18, { foot: true, m: 'frame' }))
  // eyes to lift it by: two on the front corners, two at the back
  k.mirror(() => { A.on(k, [sideAt(CAST76, box76, .92, 1.0), .92, 1.0], [.9, .2, .5], () => A.liftEye(k, .13), [0, .3, 1]); A.on(k, [sideAt(CAST76, box76, .92, -1.62) - .02, .92, -1.62], [1, .1, -.3], () => A.liftEye(k, .15), [0, .3, 1]) })
  // the armoured hood of the fan at the back, the foot of the aerial, the post of the machine gun
  A.prism(k, [[-2.14, .42], [-2.44, .5], [-2.5, .62], [-2.5, .86], [-2.4, 1.0], [-2.14, 1.06]], { w: .56, b: .05 }); k.at(0, .48, -2.36, () => A.brick(k, .4, .05, .16, { m: 'ink' }))
  k.at(.62, 1.22, -1.72, () => A.aerial(k, .8)); if (mg) k.at(0, 1.3, -1.14, () => A.browning(k, { h: .36 }))
  // the port in the left wall
  { const x = sideAt(CAST76, box76, .66, -.86); A.on(k, [x, .66, -.86], [1, .06, -.2], () => { k.plate(A.oblong(.54, .56, .1), .09, { b: .035 }); k.at(0, .08, 0, () => k.plate(A.oblong(.4, .42, .08), .06, { b: .025 })); k.at(0, .1, .27, () => A.brick(k, .4, .1, .08)) }) }
  if (star) for (const x of [1, -1]) A.wrapMark(k, army, star, (u, v) => [x * sideAt(CAST76, box76, .6 + v, .24 + u), .6 + v, .24 + u])
}
/** The 76 mm gun M1 in its square shield, the canvas around it, the sight on the right and the machine gun on the left. brake: the two-chambered one of 1945, else only the ring on its thread. */
export function gun76(k, { brake = false, tip = 5.62 } = {}) {
  A.on(k, [0, .06, .08], [0, 0, 1], () => { k.plate(A.oblong(2.2, 1.08, .2), .1, { m: 'trim', b: .03 }); k.plate(A.oblong(2.04, .94, .16), .34, { b: .07 }) })
  k.lathe([[.47, .38], [.42, .48], [.31, .6], [.27, .68], [.26, .86], [.2, .89]], { axis: 'z', n: 18, hi: [4] })
  k.at(-.68, .24, .41, () => { k.lathe([[.13, 0], [.12, .03], [.08, .035]], { axis: 'z', n: 12 }); k.lathe([[.085, .036], [0, .036]], { axis: 'z', n: 10, m: 'ink' }) }); k.at(.6, .1, .41, () => { k.lathe([[.13, 0], [.11, .06], [.06, .07]], { axis: 'z', n: 12 }); k.lathe([[.045, .04], [.045, .24], [0, .24]], { axis: 'z', n: 7, m: 'frame' }) })
  k.mirror(() => { for (const y of [.42, -.3]) k.at(.9, y, .4, () => k.lathe([[.05, 0], [0, .06]], { axis: 'z', n: 5 })); k.at(.7, .54, .3, () => A.liftEye(k, .1)) })
  k.moving('recoil', [0, 0, .8], () => { const s = [[.8, .19], [1.7, .18], [1.8, .165], [tip - 1.4, .128], [tip - .3, .112]]; if (brake) { A.barrel(k, s, { open: false }); tip = A.brake(k, tip - .3, .112, { R: .22, l: .74 }) } else A.barrel(k, [...s, [tip - .28, .145], [tip, .145]]) })
  return { mouth: [[0, 0, tip]] }
}
/** The wide flap below the back plate of a late M4A3 that turns the exhaust away. */
export function exhaustFlap(k) {
  sheet(k, [[-2.12, 2.12, -4.7], [2.12, 2.12, -4.7], [1.94, 1.7, -5.34], [-1.94, 1.7, -5.34]], .06); k.mirror(() => k.at(1.96, 0, 0, () => A.prism(k, [[-4.66, 2.34], [-4.72, 2.08], [-5.3, 1.72], [-5.3, 1.8]], { w: .06, b: 0 })))
}
// M4A3(76)W, 1944, on the narrow track: the hull of the late M4A3 with the tall square-faced turret whose bustle hangs far out over the engine, and a long, bare gun that reaches well past the nose.
models['us-sherman-m4a3-76'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  A.shermanGear(rig, { face: 'steel' })
  rig.add('body', null, k => {
    hull47(k); deck47(k, o); exhaustFlap(k); k.mirror(() => A.on(k, [2.225, 2.72, .9], [1, 0, 0], () => k.at(0, .01, 0, () => mark(k, o.army, .44))))
    k.at(0, edge(-4.1) + .03, -4.12, () => A.bedroll(k, 2.1, .2), [.1, 0, 0])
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
/** Puts fn on the front plate of 56 degrees: t from its upper (0) to its lower edge (1). */
export const front56 = (k, x, t, fn, up) => A.on(k, [x, 3.3 - t * 1.2, 2.24 + t * 1.78], [0, .829, .559], fn, up)
/** The profile of the nose over the gears: [z, y]. */
const NOSE = [[3.9, 2.12], [4.28, 2.08], [4.62, 1.96], [4.86, 1.74], [4.98, 1.42], [4.93, 1.1], [4.74, .86], [4.4, .73], [3.7, .74]]
/** The nose in one casting, with round ends. */
export function castNose(k) { const c = [4.1, 1.42]; skin(k, [[1.37, .8], [1.35, .9], [1.27, .97], [1.12, 1], [-1.12, 1], [-1.27, .97], [-1.35, .9], [-1.37, .8]].map(([x, q]) => NOSE.map(([z, y]) => [x, lerp(c[1], y, q), lerp(c[0], z, q)])), { soft: true }) }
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
  A.prism(k, [[2.24, 3.3], [4.02, 2.1], [3.6, 2.06], [-4.6 - R, 2.02], [-4.76 - R, 2.02], [-4.46 - R, edge56(-4.46 - R)], [.4, 3.3]], { w: 4.45, b: .055 })
  A.prism(k, [[4.0, 2.1], [4.0, .76], [-3.9 - R, .8], [-4.36 - R, 2.1]], { w: 2.72, b: 0 })
  // the bolted strip for the sand shields along the lower edge, the short mudguards
  k.mirror(() => {
    k.at(2.235, 2.07, -.38 - R / 2, () => A.brick(k, .05, .11, 8.7 + R)); const F = [[2.12, 3.94], [2.12, 4.34], [2.02, 4.66], [1.82, 4.9]]; for (let i = 0; i < 3; i++) sheet(k, [[1.36, ...F[i]], [2.2, ...F[i]], [2.2, ...F[i + 1]], [1.36, ...F[i + 1]]], .05)
  })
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
 * tracks: spare links on the front plate, as [x, t, how many]. vent: the cast hood over the fan at the right of the front plate.
 */
export function deck56(k, { long = 0, engine = long ? 'a4' : 'm4', gun = true, tracks, face = 'chevron', tools = true, lights = true, vent = true } = {}) {
  const R = long, F = Math.atan(.138), D = (x, z, fn) => k.at(x, edge56(z) + .01, z, fn, [-F, 0, 0]), front = (x, t, fn, up) => front56(k, x, t, fn, up)
  // the flange with its bolts, the shackles, the lights under their guards, the eyes to lift the hull by
  k.at(0, 2.13, 4.07, () => { k.box(2.7, .1, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .205, .05, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.55, 0, 0])
  k.mirror(() => {
    k.at(.8, 0, 0, () => { A.prism(k, [[4.84, 1.34], [5.16, 1.22], [5.16, 1.08], [4.84, .98]], { w: .12, b: 0 }); k.at(0, 1.15, 5.08, () => A.shackle(k, { w: .22, l: .36, r: .055 }), [-1.35, 0, 0]) })
    if (lights) { front(1.7, .6, () => guardLite(k)); k.at(1.7, 2.6, 3.32, () => lampLite(k)) }
    front(2.0, .34, () => k.at(0, 0, .02, () => A.liftEye(k, .13), [0, PI / 2, 0]))
    // the small oval hatches, turned outwards, with a periscope in each
    k.at(.88, 3.35, 2.02, () => { ovalLite(k); k.at(0, .15, .16, () => A.periscope(k, { s: .95 })) }, [0, .5, 0]); k.at(1.86, 3.3, 1.5, () => capLite(k, .22))
  })
  k.at(0, 3.3, 1.94, () => capLite(k, .21)); if (vent) k.at(-1.66, 2.88, 2.56, () => k.lathe([[.34, 0], [.34, .16], [.28, .26], [.12, .32], [0, .33]], { n: 18, soft: true }))
  if (gun) front(-.92, .66, () => A.ballMount(k, { r: .31, gun: .62, lean: .93 })); else front(-.9, .68, () => k.loft([{ y: 0, p: rect(.72, .56) }, { y: .04, p: rect(.72, .56) }, { y: .15, p: rect(.44, .3), hi: true }], {}))
  if (tracks) front(tracks[0], tracks[1], () => A.spareTrack(k, tracks[2], A.blockLink({ face }), .68, .25, { along: 'z' }))
  // the engine deck
  if (engine === 'a4') {
    // the armour of the radiator in two leaning halves, then four plain doors with their hinges
    k.mirror(() => { k.at(.64, 0, 0, () => { const y = edge56(-2.7); A.prism(k, [[-2.18, y + .02], [-2.24, y + .3], [-2.46, y + .34], [-3.12, y + .16], [-3.2, y - .06]], { w: 1.14, b: .05 }) }); D(.66, -3.82, () => { k.plate(rect(1.22, 1.06, .05), .05, { b: .02 }); k.one(() => { for (const z of [-.3, .3]) k.at(.62, .06, z, () => A.brick(k, .22, .08, .16)) }) }); D(.66, -4.74, () => { k.plate(rect(1.22, .62, .05), .05, { b: .02 }); k.at(0, .05, 0, () => A.handle(k)) }) })
  } else if (engine === 'm4') {
    // the armoured mouth for the air behind the turret, then two doors that meet in the middle
    { const y = edge56(-2.2); A.prism(k, [[-1.86, y + .02], [-1.96, y + .22], [-2.5, y + .15], [-2.6, y - .08]], { w: 1.9, b: .04 }); k.one(() => { for (const z of [-2.06, -2.22, -2.38]) k.at(0, y + .2 - (-2.0 - z) * .13, z, () => A.brick(k, 1.66, .03, .07, { m: 'ink' }), [-.13, 0, 0]) }) }
    k.mirror(() => { D(.58, -3.4, () => { k.plate(rect(1.1, 1.5, .05), .05, { b: .02 }); k.at(-.36, .05, .5, () => A.handle(k)); k.at(-.36, .05, -.5, () => A.handle(k)); k.one(() => { for (const z of [-.5, .5]) k.at(.56, .06, z, () => A.brick(k, .22, .08, .16)) }) }) }); D(0, -4.32, () => k.plate(rect(2.2, .2, .04), .05, { b: .02 }))
  } else k.mirror(() => { D(.58, -2.76, () => { A.louvre(k, 1.1, 1.72, { n: 11, cross: 2, rim: .1 }); k.at(.4, .06, .62, () => A.handle(k)); k.at(.4, .06, -.62, () => A.handle(k)) }); D(.56, -4.04, () => { k.plate(rect(1.1, .66, .05), .05, { b: .02 }); k.at(0, .05, 0, () => A.handle(k)) }) })
  // caps, the armoured domes and the tail lights at the corners, eyes, tools and the cable
  k.mirror(() => { D(1.56, -1.78, () => k.lathe([[.26, 0], [.25, .04], [.2, .05], [.19, .1], [0, .12]], { n: 12, hi: [2] })); D(1.74, -3.92 - R, () => { k.lathe([[.29, 0], [.27, .1], [.17, .19], [0, .22]], { n: 14, soft: true }); k.at(0, .08, -.36, () => { k.lathe([[0, .1], [.09, .1], [.09, -.05], [.07, -.06], [0, -.05]].reverse(), { axis: 'z', n: 8, m: 'main' }); A.handle(k, .34, .22) }) }); k.at(1.98, edge56(-3.4 - R), -3.4 - R, () => A.liftEye(k, .15), [0, PI / 2, 0]) })
  if (tools) { D(-1.92, -1.3, () => A.tool(k, 'bar', .8)); D(-1.62, -2.7 - R, () => A.tool(k, 'shovel', .9)); D(1.6, -2.6 - R, () => A.tool(k, 'axe', .9)); D(1.36, -2.5 - R, () => A.tool(k, 'sledge', .85)); const y = z => edge56(z) + .07; A.cable(k, [[1.96, y(.4), .4], [1.98, y(-.2), -.2], [1.96, y(-1.2), -1.2], [1.86, y(-2.3), -2.3], [1.95, y(-3), -3]], { r: .045, step: 2 }) }
  // the back: exhaust pipes and shackles below the overhang
  const z = -4.3 - R; k.mirror(() => { k.at(.5, 1.74, z - .02, () => k.lathe([[.12, -.12], [.12, -.36], [.15, -.36], [.15, 0], [0, 0]], { axis: 'z', n: 10, m: 'frame' })); A.on(k, [1.08, 1.24, z + .16], [0, -.1, -1], () => { A.brick(k, .28, .2, .22, { foot: true }); k.at(0, .16, 0, () => A.shackle(k, { w: .22, l: .32 })) }); A.on(k, [.42, 1.3, z + .2], [0, -.2, -1], () => k.plate(rect(.78, .8, .05), .06, { b: .02 })) })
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
export function sternBox(k, z) { A.prism(k, [[z + .1, 2.6], [z - .02, 2.7], [z - .5, 2.64], [z - .58, 2.3], [z - .26, 1.96], [z - .1, 1.96]], { w: 2.9, b: .04 }); A.prism(k, [[z + .02, 2.72], [z - .5, 2.68], [z - .53, 2.58], [z + .02, 2.62]], { w: 2.98, b: .02 }); k.one(() => { for (const x of [-.8, .8]) k.at(x, 2.56, z - .55, () => A.brick(k, .1, .22, .05, { m: 'frame' })) }) }
/** The mudguards that hang behind the tracks. z: the back of the hull. */
export const sternFlaps = (k, z) => k.mirror(() => sheet(k, [[1.38, 2.04, z], [2.22, 2.04, z], [2.18, 1.4, z - .24], [1.42, 1.4, z - .24]], .05))
/** A turret plate that follows the round wall of the 75 mm turret: side 1 or -1, z from and to, y from and to, h thick. */
export function cheekPlate(k, side, [z0, z1], [y0, y1], h = .08) {
  const N = 5, Y = [0, .33, .66, .97].map(t => lerp(y0, y1, t)), at = (i, y, d) => { const z = lerp(z0, z1, i / N) - (y - y0) * .2; return [side * (wallAt(CAST75, y, z) + d), y, z] }
  skin(k, Array.from({ length: N + 1 }, (_, i) => [at(i, y0, -.05), ...Y.map((y, j) => at(i, y, h + (j ? .015 : .05))), at(i, y1, h * .5), at(i, y1, -.05)]), { hi: [4] })
}
// ---------------------------------------------------------------- the Firefly
/**
 * What is on the 75 mm turret of 1942 and 1943: the ring with two half lids for the commander and, when there is one, the hatch of the loader: 'oval', 'square' (British) or false. cheek: the extra plate on the right. mg: the heavy machine gun. star: how large on the sides, starZ: where.
 */
export function fittingsEarly(k, { army, loader = false, cheek = true, mg = false, star = .4, starZ = .2, aerials = true } = {}) {
  k.at(-.72, 1.14, -.42, () => A.splitHatch(k, { r: .84 })); if (loader === 'oval') k.at(.76, 1.19, -.36, () => ovalLite(k, .64, .94), [0, .15, -.13])
  if (loader === 'square') k.at(.8, 1.17, -.2, () => { k.plate(A.oblong(.84, .98, .1), .06, { b: .02 }); k.at(0, .05, 0, () => k.plate(A.oblong(.7, .84, .08), .08, { b: .03 })); k.at(.32, .1, 0, () => A.brick(k, .14, .12, .6)); k.at(-.12, .13, -.2, () => A.handle(k)) }, [0, .1, -.13])
  k.at(-.62, 1.13, .62, () => A.periscope(k, { s: 1.05 })); k.at(.6, 1.11, .62, () => A.periscope(k, { s: 1.05 }), [0, .1, -.08]); k.at(.02, 1.18, .5, () => capLite(k, .24))
  // the blade to aim the turret by, the eyes, the lamp, the port in the left wall
  k.at(-.98, 1.04, .56, () => A.prism(k, [[-.12, 0], [.12, 0], [.05, .44], [-.05, .44]], { w: .05, b: 0, m: 'frame' })); k.mirror(() => { A.on(k, [1.5, .96, .5], [1, .55, .4], () => A.liftEye(k, .13), [0, .4, 1]); A.on(k, [wallAt(CAST75, .42, -1.5), .42, -1.5], [1, 0, -.6], () => A.liftEye(k, .13), [0, .3, 1]) })
  k.at(.2, 1.17, -.95, () => { k.lathe([[.06, 0], [.05, .1], [0, .1]], { n: 7 }); k.at(0, -.02, 0, () => lampLite(k, .14, .1)) })
  A.on(k, [1.62, .62, -.82], [1, 0, -.42], () => { k.plate(A.oblong(.52, .5, .1), .1, { b: .035 }); k.at(0, .09, .22, () => A.brick(k, .4, .1, .08)) })
  if (aerials) k.at(.5, 1.0, -1.72, () => A.aerial(k, .8)); if (mg) k.at(0, 1.16, -1.16, () => A.browning(k, { h: .42 }))
  if (cheek) cheekPlate(k, -1, [1.02, -.12], [.12, .86])
  if (star) { A.wrapMark(k, army, star, (u, v) => [wallAt(CAST75, .58 + v, starZ + u), .58 + v, starZ + u]); if (!cheek) A.wrapMark(k, army, star, (u, v) => [-wallAt(CAST75, .58 + v, starZ + u), .58 + v, starZ + u]) }
}
/** The 75 mm gun with its sight on the right, where the gunner sits, and the machine gun on the left. */
export function gun75r(k) { let g; k.at(0, 0, 0, () => { g = gun75(k) }, [0, 0, 0], [-1, 1, 1]); return g }
/** The turret of the Firefly: that of the 75 mm Sherman with a square hatch for the loader, a box for the radio on the bustle and no machine gun on the roof. */
export function fittingsFirefly(k, { army }) {
  fittingsEarly(k, { army, loader: 'square', star: .38, aerials: false })
  A.prism(k, [[-1.7, .26], [-2.98, .3], [-3.0, .38], [-3.0, .98], [-2.92, 1.02], [-1.7, 1.02]], { w: 1.94, b: .05 }); k.at(0, 1.0, -2.55, () => k.plate(rect(1.8, .74, .05), .06, { b: .025 })); k.one(() => { for (const x of [-.6, .6]) k.at(x, .9, -3.0, () => A.brick(k, .16, .2, .05, { m: 'frame' })) })
  k.at(.7, 1.04, -2.3, () => A.aerial(k, 1.1)); k.at(-.7, 1.04, -2.3, () => A.aerial(k, .7))
}
/** The 17-pounder in its rounded shield: thin and very long, with a ball-shaped brake. pale: the front half painted pale below with a wavy edge, to look short. */
export function gun17(k, { pale = true, tip = 6.2 } = {}) {
  const P = [[-.16, -.39], [.22, -.4], [.42, -.3], [.53, -.1], [.53, .1], [.42, .3], [.22, .4], [-.16, .39]]
  skin(k, [[1.05, .82], [1.03, .92], [.95, 1], [-.95, 1], [-1.03, .92], [-1.05, .82]].map(([x, q]) => P.map(([z, y]) => [x, y * q, z * q])), { soft: true })
  k.lathe([[.32, .5], [.31, .58], [.25, .62], [.21, .63]], { axis: 'z', n: 18, hi: [1] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.at(Math.cos(a) * .36, Math.sin(a) * .36, .48, () => k.lathe([[.06, 0], [.05, .07], [0, .08]], { axis: 'z', n: 6 })) } })
  k.at(-.62, .14, .53, () => k.lathe([[.07, 0], [0, .01]], { axis: 'z', n: 10, m: 'ink' })); k.at(-.84, .2, .49, () => k.lathe([[.045, 0], [0, .01]], { axis: 'z', n: 8, m: 'ink' })); k.at(.62, .08, .5, () => { k.lathe([[.1, 0], [.09, .06], [.05, .07]], { axis: 'z', n: 10 }); k.lathe([[.045, .04], [.045, .24], [0, .24]], { axis: 'z', n: 7, m: 'frame' }) }); k.mirror(() => k.at(.72, .37, .06, () => A.liftEye(k, .1)))
  let end = tip; k.moving('recoil', [0, 0, .8], () => {
    const R = z => lerp(.175, .108, (z - .8) / (tip - 1.4)), z1 = tip - .6; A.barrel(k, [[.6, .185], [1.0, .175], [2.6, R(2.6)], [z1 - .22, R(z1)], [z1 - .2, .135], [z1, .135]], { open: false, n: 12 }); const tube = k.piece; end = A.brake(k, z1, .12, { form: 'ball', R: .205, l: .6 })
    if (pale) { const z0 = 3.0, n = 20; painted(k, tube, () => { A.begin(k, 'accent'); const p = (z, a) => { const r = R(z) + .012; return [Math.sin(a) * r, -Math.cos(a) * r, z] }, w = i => 1.72 + .3 * Math.sin(i / n * PI * 11), q = 3; for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { const za = lerp(z0, z1 - .24, i / n), zb = lerp(z0, z1 - .24, (i + 1) / n), t = u => (u / q * 2 - 1), a = t(j), b = t(j + 1), N = x => [Math.sin(x), -Math.cos(x), 0], C = [a * w(i), b * w(i), b * w(i + 1), a * w(i + 1)]; k.quad(p(za, C[0]), p(za, C[1]), p(zb, C[2]), p(zb, C[3]), C.map(N)) } }) }
  })
  return { mouth: [[0, 0, end]] }
}
// Sherman VC Firefly, 1944: the long hull of the M4A4 with gaps between its bogies, a bolted nose in three parts, the round turret with a square box on its back, and the very long thin 17-pounder with a ball for a muzzle brake, painted pale below; no gun in the bow.
models['uk-sherman-firefly'] = { family: 'us-sherman', real: true, paint: BRITISH, paints: { ca: { main: '#5a6340' } }, build(rig, u) {
  const o = { army: u.army }, L = .66
  A.shermanGear(rig, { ...LONG, face: 'steel' })
  rig.add('body', null, k => {
    const on = hull56(k, { long: L, hoods: 'plated' }); deck56(k, { long: L, gun: false, face: 'steel', tracks: [.1, .7, 3] }); sternBox(k, -5.14); sternFlaps(k, -5.4)
    for (const { side, z, id } of on) A.on(k, [side * 2.225, 2.68, z], [side, 0, 0], () => k.at(0, .072, 0, () => (z > 0 ? census(k, 'T232568', .23, { on: id }) : mark(k, o.army, .38)))); A.on(k, [2.225, 2.62, -1.05], [1, 0, 0], () => mark(k, o.army, .38))
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turret75(k); fittingsFirefly(k, o) })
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
/** One link of a chain or a ball at its end: eight faces, w wide, h high, d deep. */
const bead = (k, x, y, z, w, h, d) => { const P = [[x - w, y, z], [x, y, z + d], [x + w, y, z], [x, y, z - d]]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; k.tri(a, b, [x, y + h, z]); k.tri(b, a, [x, y - h, z]) } }
/** A heavy chain that hangs down from [x, y, z], l long, with a ball at its end; lean: how far it swings aside, [x, z] for each unit of its length. */
export function flailChain(k, [x, y, z], l, [a, b] = [0, 0]) {
  const n = Math.max(4, Math.round(l / .34)), h = l / n
  A.begin(k, 'metal'); for (let i = 0; i < n; i++) { const t = (i + .5) * h, flat = i % 2; bead(k, x + a * t, y - t, z + b * t, flat ? .05 : .115, h * .64, flat ? .115 : .05) }
  A.begin(k, 'frame'); bead(k, x + a * l, y - l - .08, z + b * l, .13, .15, .13)
}
/** The whole flail: two girders, the drum with its chains and wire cutters, the drive on the right and the shield against the blast. y: how high the drum lies, at z = 7.42. sign: the red square with the number of the regiment (paint.trim is red then). */
export function flail(k, { y = 2.75, sign } = {}) {
  const z = 7.42, up = t => lerp(1.92, y, t), at = t => lerp(1.5, z, t), line = (t, d) => [at(t), up(t) + d]
  for (const s of [1, -1]) k.at(s * 2.46, 0, 0, () => {
    // a girder: its web, its two flanges, the holes in it; it ends in a point beside the middle bogie
    A.prism(k, [line(1.04, .2), line(1.04, -.2), line(.12, -.2), line(-.12, -.06), line(.12, .2)], { w: .1, b: 0 }); for (const d of [.22, -.22]) A.prism(k, [line(1.04, d + .03), line(1.04, d - .03), line(.12, d - .03), line(.12, d + .03)], { w: .26, b: 0 })
    k.one(() => { for (let i = 0; i < 7; i++) k.at(s * .05, up(.22 + i * .1), at(.22 + i * .1), () => k.lathe(s > 0 ? [[.065, 0], [0, .012]] : [[0, -.012], [.065, 0]], { axis: 'x', n: 7, m: 'ink' })) })
    A.prism(k, [[4.0, up(.4) - .2], [3.7, 1.24], [2.5, 1.12], [2.1, up(.1) - .16]], { w: .34, b: .04 }); A.prism(k, [[6.9, up(.87) - .2], [6.5, up(.8) - .72], [5.35, up(.62) - .74], [5.2, up(.6) - .2]], { w: .1, b: .02 })
    // the ram that lifts it
    k.tube([[-s * .04, 1.34, .7], [-s * .02, 1.42, 1.9]], .13, { n: 9 }); k.tube([[-s * .02, 1.42, 1.9], [0, 1.5, 2.6]], .07, { n: 7, m: 'metal' })
  })
  // the shield behind the drum and the tube that ties both arms together
  A.prism(k, [[5.02, 3.0], [5.1, 3.06], [5.6, 2.82], [5.9, 2.0], [5.8, 1.96], [5.5, 2.74]], { w: 4.72, b: 0 }); k.at(-2.4, up(.66) - .28, at(.66), () => k.lathe([[.13, 0], [.13, 4.8]], { axis: 'x', n: 10 }))
  // the drum, the toothed discs that cut wire, the bearing on the left, the hood of the gears on the right
  k.at(0, y, z, () => {
    k.lathe([[.3, -2.2], [.3, 2.2]], { axis: 'x', n: 16 })
    for (const s of [1, -1]) { k.at(s * 2.24, 0, 0, () => { k.lathe([[0, -.05], [.56, -.05], [.56, .05], [0, .05]], { axis: 'x', n: 20 }); k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(0, Math.cos(a) * .53, Math.sin(a) * .53, () => k.loft([{ y: 0, p: rect(.08, .24) }, { y: .15, p: rect(.05, .12) }], { m: 'metal', low: false }), [a, 0, 0]) } }) }); k.at(s * 2.3, 0, 0, () => k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(0, Math.cos(a) * .42, Math.sin(a) * .42, () => k.lathe(s > 0 ? [[.045, 0], [0, .05]] : [[0, -.05], [.045, 0]], { axis: 'x', n: 5 })) } })) }
    k.lathe([[.3, 2.28], [.3, 2.36], [.22, 2.4], [.22, 2.66], [.16, 2.72], [0, 2.72]], { axis: 'x', n: 14, hi: [3] })
    k.at(-2.72, 0, 0, () => A.prism(k, [[-.62, .5], [-.2, .66], [.36, .6], [.66, .36], [.66, -.42], [.4, -.62], [-.3, -.56]], { w: .66, b: .06 })); if (sign) A.on(k, [-2.72, -.03, .665], [0, 0, 1], () => { k.plate(rect(.5, .5), .012, { m: 'trim', b: 0 }); const id = k.piece; k.at(0, .012, 0, () => census(k, sign, .32, { on: id })) })
    // the chains hang from lugs that wind around the drum
    k.one(() => { for (let i = 0; i < 20; i++) { const x = -2.0 + i * .21, a = i * 1.9; k.at(x, Math.cos(a) * .3, Math.sin(a) * .3, () => k.loft([{ y: -.02, p: rect(.08, .26) }, { y: .13, p: rect(.07, .1) }], { low: false }), [a, 0, 0]) } })
    k.one(() => { for (let i = 0; i < 24; i++) { const x = -2.04 + i * .1775, q = [.4, -.34, .22][i % 3], h = [.04, -.02, -.28][i % 3], j = Math.sin(i * 7.3); flailChain(k, [x, h + .06, q], y + h - .32 + j * .12, [j * .035, Math.cos(i * 4.1) * .04]) } })
  })
  // the drive on the right: the gears at the hull, the housing of the joint, the shaft along the arm
  k.at(-2.56, 2.68, 2.1, () => k.box(.66, 1.02, .8, { b: .06 })); k.at(-2.66, 2.62, 2.5, () => k.lathe([[.36, 0], [.36, .08], [.3, .16], [.17, .62], [.17, .8], [.2, .82], [.2, .94], [.12, .96]], { axis: 'z', n: 14, hi: [4, 6] }), [-.05, 0, 0]); k.tube([[-2.66, 2.68, 3.4], [-2.7, y + .16, 6.9]], .1, { n: 8 })
}
// Sherman Crab, 1944: the long British M4A4 with two girders beside its tracks that carry a drum as wide as the tank, hung with heavy chains to beat mines out of the ground; the shaft that turns it runs along the right side, and two bent poles with lamps stand at the back.
models['us-sherman-crab'] = { family: 'us-sherman', real: true, paint: { ...BRITISH, trim: '#b03a2c' }, paints: { us: { main: '#5f623e' } }, build(rig, u) {
  const o = { army: u.army }, L = .66
  lightGear(rig, { ...LONG, face: 'steel' })
  rig.add('body', null, k => {
    const on = hull56(k, { long: L, hoods: 'plated' }); deck56(k, { long: L, gun: false, face: 'steel', tools: false, lights: false }); sternBox(k, -5.14); sternFlaps(k, -5.4)
    for (const { side, z, id } of on) if (z > 0 && side > 0 || z < 0) A.on(k, [side * 2.225, 2.68, z], [side, 0, 0], () => k.at(0, .072, 0, () => (z > 0 ? census(k, 'T148090', .23, { on: id }) : mark(k, o.army, .38))))
    // a bin on the left side, the poles with lamps that show the way to those behind
    k.at(2.2, 0, -.72, () => { A.prism(k, [[0, 3.22], [.46, 3.16], [.48, 2.76], [.14, 2.44], [0, 2.44]], { w: 2.5, b: .04 }) }, [0, PI / 2, 0]); k.one(() => { for (const z of [-1.5, 0]) k.at(2.69, 3.08, z, () => A.brick(k, .05, .2, .12, { m: 'frame' })) })
    k.mirror(() => { k.tube([[1.72, 2.6, -4.9], [1.72, 3.3, -5.1], [1.72, 3.9, -5.4], [1.72, 4.3, -5.9]], .05, { n: 5, step: 2 }); k.at(1.72, 4.34, -5.98, () => k.lathe([[0, -.12], [.13, -.1], [.13, .1], [0, .12]], { axis: 'z', n: 10, m: 'metal' }), [.5, 0, 0]) })
  })
  rig.add('secondary', null, k => flail(k, { sign: o.army === 'us' ? undefined : '53' }))
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turret75(k); fittingsEarly(k, { ...o, star: .4 }) })
  rig.main = rig.add('main', g, k => gun75r(k))
  return { tur }
} }

// ---------------------------------------------------------------- the Calliope
/** A road wheel lying on a surface: the crews carried them on the front plate. */
export const spareRoadWheel = k => k.at(0, .17, 0, () => { const lx = (p, o) => k.lathe(p, { n: 16, ...o }); lx([[.32, -.17], [.43, -.17], [.43, .15], [.4, .18], [.32, .18]], { m: 'rubber' }); lx([[.33, .17], [.27, .08], [.14, .05], [.12, .12], [0, .13]], { hi: [0] }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .1, 0, () => k.at(0, 0, .21, () => A.brick(k, .06, .05, .16)), [0, i / 5 * PI * 2, 0]) }) })
/** The T34 launcher over the turret, in the frame of the turret: 36 tubes in two rows above, two blocks of 12 below, the posts on the turret's sides with their long springs, and the arm down to the gun. Returns the ends of the tubes. */
export function calliope(k) {
  const y = 2.62, z0 = -1.32, L = 3.9, r = .1, p = .218, mouth = []
  // the tubes of a block are one piece, and so are their ends: thin lines between them, clear holes
  const block = T => { const each = f => k.one(() => { for (const [x, yy, z, l] of T) k.at(x, yy, z, () => f(l)) }), lz = (q, m) => k.lathe(q, { axis: 'z', n: 7, m }); each(l => lz([[r, 0], [r, l]])); each(l => { lz([[r + .012, l], [.058, l + .012]], 'metal'); lz([[.06, l + .01], [0, l - .1]], 'ink') }); each(() => lz([[0, -.004], [r, -.004]], 'ink')); for (const [x, yy, z, l] of T) mouth.push([x, yy, z + l]) }
  for (const row of [0, 1]) block(Array.from({ length: 18 }, (_, i) => [(i - 8.5) * p + (row ? .03 : -.03), y + row * .2, z0, L]))
  for (const s of [1, -1]) for (const row of [0, 1]) block(Array.from({ length: 6 }, (_, i) => [s * (2.5 + i) * p, y - .56 + row * .2, z0 + .1, L - .3]))
  // the cross bars that hold them, with uprights at their ends
  for (const z of [-.42, 1.5]) { k.at(0, y - .17, z, () => A.brick(k, 4.3, .12, .2)); for (const s of [1, -1]) { k.at(s * 2.09, y - .24, z, () => A.brick(k, .08, .86, .22, { foot: true })); k.at(s * (5 * p), y - .43, z, () => A.brick(k, 6.3 * p, .1, .16)); k.at(s * 1.82 * p, y - .4, z, () => A.brick(k, .07, .5, .16)); k.at(s * 8.2 * p, y - .4, z, () => A.brick(k, .07, .5, .16)) } }
  // the posts: bolted to the wall of the turret, each with its spring
  k.mirror(() => {
    k.at(2.06, 0, -.42, () => { k.at(0, .26, 0, () => k.box(.2, 2.14, .34, { foot: true, b: .03 })); k.at(-.17, .62, 0, () => A.brick(k, .3, .5, .5)); k.at(-.1, 1.02, .3, () => { k.lathe(Array.from({ length: 13 }, (_, i) => [i % 2 ? .1 : .07, i * .1]), { n: 8 }) }); k.at(0, 2.4, 0, () => k.lathe([[.17, -.16], [.17, .16]], { axis: 'x', n: 10 })) })
  })
  k.at(-2.1, 2.3, -.42, () => k.lathe([[.08, 0], [.08, 4.2]], { axis: 'x', n: 8 }))
  // the arm: a clamp on the barrel, two rods that meet under the tubes
  k.at(0, .57, 2.45, () => { k.lathe([[.27, -.16], [.27, .16], [.18, .17]], { axis: 'z', n: 12 }); k.at(0, .3, 0, () => A.brick(k, .2, .24, .26)) }); k.mirror(() => k.tube([[.1, .92, 2.45], [.16, 2.42, 1.5]], .05, { n: 6 })); k.at(0, 1.6, 2.02, () => A.brick(k, .3, .08, .1)); k.at(0, 2.42, 1.5, () => A.brick(k, 1.0, .1, .2))
  // the wires that fire them
  for (const s of [1, -1]) k.tube([[s * .5, 1.1, -1.0], [s * .7, 1.5, -1.5], [s * .8, 2.0, -1.5], [s * .8, 2.2, -1.25]], .03, { n: 4, m: 'frame', step: 2 })
  return mouth
}
// Sherman Calliope, 1944: a 75 mm Sherman of 1943 (steep front, plates before the drivers, nose in one piece) under a raft of 60 rocket tubes: two wide rows above, two hanging blocks below, carried on posts at the turret's sides and tilted by an arm on the gun.
models['us-sherman-calliope'] = { family: 'us-sherman', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  lightGear(rig, { face: 'chevron' })
  rig.add('body', null, k => {
    const on = hull56(k, { nose: 1, hoods: 'plated' }); deck56(k, { engine: 'm4' })
    for (const { side, z } of on) if (z < 0 || side > 0) A.on(k, [side * 2.225, 2.68, z], [side, 0, 0], () => k.at(0, .072, 0, () => mark(k, o.army, .42)))
    front56(k, .06, .3, () => spareRoadWheel(k)); front56(k, .1, .76, () => spareRoadWheel(k))
  })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3])
  rig.add('turret', tur, k => { turret75(k); fittingsEarly(k, { ...o, loader: 'oval', star: .4, starZ: .62, aerials: false }) })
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
/** The flame gear of the Sherman Crocodile on the hull: the armoured box at the right of the front plate, the plated pipe along the upper edge of the right side and the joint for the trailer at the back. The gun itself is flameGun, at FLAME. */
export function flameGear(k, { long = 0 } = {}) {
  const z1 = -4.7 - long, e = edge56
  k.at(-1.76, 0, 0, () => { A.prism(k, [[1.76, 3.46], [2.96, 3.5], [3.08, 3.42], [3.22, 2.6], [1.76, 3.1]], { w: .98, b: .05 }); k.one(() => { for (const x of [-.4, -.13, .13, .4]) k.at(x, 3.34, 3.1, () => k.lathe([[.04, 0], [0, .05]], { axis: 'z', n: 4 })) }) })
  // the pipe in its armour: it follows the edge of the side, with straps, and turns in behind the hull
  k.at(-2.37, 0, 0, () => { A.prism(k, [[2.62, 3.42], [2.7, 3.3], [2.7, 2.86], [2.6, 2.8], [.4, 2.86], [z1, e(z1) - .44], [z1 - .16, e(z1) - .34], [z1 - .16, e(z1) - .06], [z1, e(z1) + .04], [.4, 3.36], [2.2, 3.4]], { w: .3, b: .05 }); for (const z of [1.5, -.4, -2.2, -3.9]) k.at(-.02, e(z) - .2, z, () => A.brick(k, .34, .6, .12), [z > .4 ? 0 : -Math.atan(.138), 0, 0]) })
  k.tube([[-2.36, e(z1) - .2, z1], [-2.3, e(z1) - .24, z1 - .42], [-1.7, e(z1) - .3, z1 - .72], [-.3, e(z1) - .34, z1 - .82]], .13, { n: 8, step: 3 })
  A.prism(k, [[z1 - .3, 2.56], [z1 - .98, 2.52], [z1 - 1.08, 2.38], [z1 - 1.02, 1.86], [z1 - .4, 1.8]], { w: .74, b: .05 }); k.at(0, 1.72, z1 - .7, () => k.lathe([[.1, -.2], [.1, .12]], { n: 8, m: 'metal' }))
}
/** Where the flame gun stands on the hull. */
export const FLAME = [-1.76, 3.48, 2.42]
/** The flame gun: a long box that turns on a round foot, with a square mouth in front. Returns its mouth. */
export function flameGun(k) {
  k.lathe([[.3, 0], [.3, .06], [.22, .1], [.22, .22]], { n: 14, hi: [1] }); A.prism(k, [[-.86, .24], [-.6, .52], [.92, .52], [.96, .46], [.96, .2], [.9, .14], [-.5, .14]], { w: .42, b: .04 }); A.prism(k, [[-.4, .5], [.1, .5], [.1, .6], [-.34, .62]], { w: .3, b: .02 })
  k.at(0, .33, .9, () => { k.lathe([[.15, 0], [.15, .42], [.1, .44]], { axis: 'z', n: 12, hi: [1] }); k.lathe([[.1, .435], [.08, .2], [0, .2]], { axis: 'z', n: 10, m: 'ink' }) }); k.tube([[.14, .2, .9], [.16, .22, 1.3], [.08, .3, 1.42]], .025, { n: 4, m: 'metal', step: 2 })
  return { mouth: [[0, .33, 1.36]] }
}
// Sherman Crocodile, 1945: the long M4A4 with its 75 mm gun, a flame gun on an armoured box at the right of the front plate, a plated pipe along the right side, and behind it the low armoured fuel trailer of the Churchill Crocodile on two tall tyres.
models['us-sherman-crocodile'] = { family: 'us-sherman', real: true, paint: OLIVE, paints: { uk: SCC15 }, build(rig, u) {
  const o = { army: u.army }, L = .66
  lightGear(rig, { ...LONG, face: 'chevron' })
  rig.add('body', null, k => {
    const on = hull56(k, { long: L, hoods: 'smooth' }); deck56(k, { long: L, vent: false }); flameGear(k, { long: L })
    for (const { side, z, id } of on) if (side > 0) A.on(k, [2.225, 2.66, z], [1, 0, 0], () => k.at(0, .072, 0, () => (o.army === 'us' ? stencil(k, 'USA 3057214', .17, { on: id }) : census(k, 'T147620', .23, { on: id }))))
    A.on(k, [2.225, 2.6, -1.3], [1, 0, 0], () => mark(k, o.army, .44))
  })
  fuelTrailer(rig, { z: -10.2 })
  const tur = rig.node(null, [0, 3.27, 0]), g = rig.node(tur, [0, .57, 1.3]), f = rig.node(null, FLAME)
  rig.add('turret', tur, k => { turret75(k); fittingsEarly(k, { ...o, star: .42, mg: false }); A.wrapMark(k, o.army, .42, (x, y) => [-wallAt(CAST75, .56 + y, -.82 + x), .56 + y, -.82 + x]) })
  rig.second = rig.add('secondary', g, k => gun75r(k)); rig.main = rig.add('main', f, k => flameGun(k))
  rig.tick.push(q => { f.rotation.y = Math.max(-1.2, Math.min(1.2, q.aim ?? 0)) })
  return { tur }
} }
