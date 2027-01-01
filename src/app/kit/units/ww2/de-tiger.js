// The Tiger family, from plans and museum pieces: Tiger I early, mid, late and command, Sturmtiger, Bergetiger, Tiger II, Jagdtiger. z = 0 is the middle of the turret ring.
import { rect } from '../../shape.js'
import { cross, dot, sheet, sub } from '../../forms.js'
import * as A from './armour.js'
import { starAerial, tankNumber } from './de-panther.js'
import { porscheGear } from './de-ferdinand.js'
import { painted, plain } from './rolling.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, as sprayed from 1943 on. */
const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
const camo43 = (seed, size = 2.1, cover = .4) => [A.patches({ size, cover, seed, m: 'panel' }), A.patches({ size: size * .9, cover: cover * .75, seed: seed + 5, m: 'trim' })]

// ---------------------------------------------------------------- Tiger I
/** The driver's plate stands nearly upright, the back plate leans in below: how far each is from the middle at height y, and which way it looks. */
const FACE = y => 3.99 - (y - 2.22) * .14, FN = [0, .139, .99], BACK = y => -4.68 + (3.07 - y) * .125, BN = [0, -.124, -.992], NOSE = z => 2.375 - (z - 3.94) * .172
const face = (k, x, y, fn, up) => A.on(k, [x, y, FACE(y)], FN, fn, up), rear = (k, x, y, fn, up) => A.on(k, [x, y, BACK(y)], BN, fn, up)
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 20, ...o })
const nut = (k, r = .045) => k.lathe([[r, 0], [r, r * .7], [0, r * 1.1]], { n: 6 })
/** The hull of a Tiger I, front and flaps and all: also under the Bergetiger and the Sturmtiger. late: without the four plates along each side. mortar: cut back in front for the sloping plate of the Sturmtiger, without the driver's plate. */
export function hull1(k, { late, mortar = false }) {
  // the tub between the tracks, and the box above them
  A.prism(k, [[3.8, NOSE(3.8)], [5.32, NOSE(5.32)], [4.93, 1.1], [4.45, .76], [3.8, .76]], { w: 3.26 })
  A.prism(k, [[-4.3, 2.5], [-4.3, .76], [BACK(1.02), 1.02], [BACK(2.5), 2.5]], { w: 3.3, b: 0 })
  A.prism(k, [...(mortar ? [[3.26, 3.07], [4.0, 2.36], [4.0, 2.15]] : [[3.76, 3.07], [3.86, 2.36], [3.86, 2.15]]), [BACK(1.88), 1.88], [BACK(3.07), 3.07]], { w: 5.36, b: .06 })
  // the driver's plate, a hand higher than the roof, with its upper corners cut
  if (!mortar) A.on(k, [0, 2.22, FACE(2.22) - .17], FN, () => k.plate([[-2.68, -.08], [2.68, -.08], [2.68, .83], [1.98, .91], [-1.98, .91], [-2.68, .83]], .17, { b: .045 }))
  k.mirror(() => {
    // the flaps over the front of the tracks: the outer strip folds in on a hinge
    const [za, zb, Y] = mortar ? [4.06, 5.24, z => 2.5 - (z - 4.06) * .4] : [3.96, 5.34, NOSE], up = mortar ? [0, .93, .37] : [0, .985, .17], F = (x0, x1) => sheet(k, [[x0, Y(za), za], [x1, Y(za), za], [x1, Y(zb), zb], [x0, Y(zb), zb]], .05); F(1.6, 2.65); F(2.67, 3.04)
    k.one(() => { for (const z of [4.35, 4.95]) A.on(k, [2.66, Y(z), z], up, () => A.brick(k, .09, .06, .2, { foot: true })); A.on(k, [2.72, Y(4.65), 4.65], up, () => A.brick(k, .34, .06, .05, { foot: true })) })
    // the four plates along each side: a bolted strip and the plate that leans out from it
    if (!late) for (let i = 0; i < 4; i++) {
      const z = q => 3.9 - q * 2.11, y = q => 2.62 - q * .0955, a = i + .008, c = i + .992
      sheet(k, [[2.69, y(a), z(a)], [2.735, y(a) - .13, z(a)], [2.735, y(c) - .13, z(c)], [2.69, y(c), z(c)]], .04); sheet(k, [[2.72, y(a) - .12, z(a)], [3.16, y(a) - .39, z(a)], [3.16, y(c) - .39, z(c)], [2.72, y(c) - .12, z(c)]], .045)
      k.one(() => { for (const q of [.04, .35, .66, .96]) A.on(k, [2.73, y(i + q) - .06, z(i + q)], [1, .2, 0], () => nut(k, .05)) })
    }
    // the flap over the back of the tracks, with its folding strip
    const R = (x0, x1) => sheet(k, [[x0, 1.98, -4.56], [x1, 1.98, -4.56], [x1, 1.34, -5.1], [x0, 1.34, -5.1]], .05); R(1.72, 2.65); R(2.67, 3.03); k.one(() => { for (const x of [1.8, 2.58]) k.at(x, 1.72, -4.84, () => A.brick(k, .05, .08, .74), [-.87, 0, 0]) })
    // the side plates run on past the nose and past the back, with shackles
    k.at(1.62, 0, 0, () => { A.prism(k, [[4.5, NOSE(4.5)], [5.3, 2.13], [5.38, 2.04], [5.43, 1.5], [5.36, 1.36], [5.1, 1.24], [4.86, .9], [4.4, .78]], { w: .17, b: .025 }); k.at(0, 1.56, 5.29, () => { k.at(-.16, 0, 0, () => k.rod(.075, .32, { axis: 'x', n: 8 })); A.on(k, [0, 0, .1], [0, 0, 1], () => A.shackle(k, { w: .3, l: .5, r: .055 })) }) })
    k.at(1.62, 0, 0, () => { A.prism(k, [[-4.4, 2.0], [-4.62, 1.96], [-4.76, 1.8], [-4.74, 1.5], [-4.4, 1.2]], { w: .15, b: .025 }); k.at(0, 1.66, -4.64, () => A.on(k, [0, 0, -.1], [0, 0, -1], () => A.shackle(k, { w: .28, l: .44, r: .055 }))) })
  })
}
/** The two air filters on each back corner of the first Tigers: two drums in one casing with funnels below, and two pipes over the deck to the engine. */
function feifel(k) {
  k.mirror(() => {
    k.at(2.15, 2.56, -4.97, () => {
      for (const x of [-.27, .27]) k.at(x, 0, 0, () => { k.lathe([[.09, -.02], [.09, .03], [.24, .22], [.24, .42]], { n: 13, hi: [1] }); k.lathe([[.24, .5], [.24, .74], [.21, .78], [0, .8]], { n: 13, hi: [1] }) })
      k.at(0, .2, 0, () => k.plate(A.oblong(1.08, .54, .25, 3), .36, { b: .03, low: true })); A.on(k, [0, .36, -.27], [0, 0, -1], () => k.lathe([[.1, 0], [.1, .05], [0, .06]], { n: 10 }))
    }, [-.12, 0, 0])
    for (const p of [[[1.62, 3.2, -4.98], [1.4, 3.2, -4.96], [1.22, 3.2, -4.62], [.8, 3.2, -3.72], [.56, 3.19, -3.2]], [[1.62, 2.88, -5.0], [1.3, 2.94, -5.02], [1.08, 3.14, -4.92], [.92, 3.2, -4.6], [.5, 3.2, -3.66], [.44, 3.19, -3.2]]]) k.tube(p, .115, { n: 8, m: 'main', step: 3 })
    for (const [x, z] of [[1.06, -4.62], [.65, -3.7]]) k.at(x, 3.31, z, () => k.box(.52, .05, .09, { m: 'frame', b: .01 }), [0, .46, 0])
    k.at(.5, 0, 0, () => A.prism(k, [[-3.3, 3.08], [-3.3, 3.32], [-3.02, 3.32], [-2.6, 3.2], [-2.6, 3.08]], { w: .4, b: .03 }))
  })
}
/** The machine gun in a front plate that lies far back: a smooth swelling of the armour with a small deep window that looks straight ahead. at: its middle on the plate. N: the way the plate looks. r: how wide. out: how much further forward the window stands. */
function gunSwell(k, at, N, { r = .4, out = 0 } = {}) {
  const s = r / .4; A.on(k, at, N, () => k.at(0, 0, 0, () => k.lathe([[.4, 0], [.39, .1], [.33, .22], [.2, .31], [0, .34]], { n: 22, soft: true }), [0, 0, 0], [s, s, s * 1.14]))
  k.at(at[0], at[1], at[2] + out, () => { A.prism(k, [[0, .1], [.377, .08], [.427, .01], [.447, -.17], [.397, -.24], [.167, -.24]], { w: .44, b: .06 }); k.at(0, -.065, .429, () => { A.brick(k, .3, .19, .034, { m: 'ink', b: 0 }); k.lathe([[0, .01], [.075, .01], [.055, .05], [0, .06]], { axis: 'z', n: 9 }); k.lathe([[.03, .04], [.03, .24], [0, .24]], { axis: 'z', n: 7, m: 'frame' }) }, [-.11, 0, 0]) }, [0, 0, 0], [s, s, s])
}
/** The exhaust of a late one: a bare can in a cast, bolted cup, and a pipe that bends to the back. y = 0 is the foot of the cup. */
function lateExhaust(k) {
  k.lathe([[.22, .3], [.22, 1.46], [.19, 1.5], [0, 1.5]], { n: 14, m: 'frame', hi: [1] }); k.tube([[0, 1.46, 0], [0, 1.64, -.02], [.02, 1.78, -.12], [.05, 1.84, -.34]], .1, { n: 8, m: 'frame', step: 3 }); k.at(.05, 1.84, -.34, () => k.lathe([[.085, -.012], [0, -.01]].reverse(), { axis: 'z', m: 'ink', n: 8 }), [0, PI, 0])
  k.lathe([[.2, 0], [.3, .12], [.32, .74], [.29, .84], [.23, .86]], { n: 14, hi: [2] }); k.mirror(() => { k.at(.38, .42, .16, () => k.box(.2, .8, .1, { b: .025 })); k.one(() => { for (const y of [.14, .42, .7]) A.on(k, [.4, y, .11], [0, 0, -1], () => nut(k, .055)) }) })
}
/** The exhaust of a Sturmtiger: a bare rusty can that stands through a cast cup bolted to the back wall and shows below it, and over its mouth a flat plate with holes on four thin posts. y = 0 is the foot of the cup, the wall .32 behind its middle. */
function openExhaust(k) {
  k.lathe([[.13, -.2], [.2, -.18], [.215, -.1], [.215, 1.26], [.19, 1.29], [.1, 1.29]], { n: 14, m: 'trim', hi: [4] }); k.at(0, 1.27, 0, () => k.lathe([[.1, .004], [0, .004]], { n: 10, m: 'ink' }))
  const D = (y, s, o = {}) => ({ y, p: [[.34, .3], [.36, 0], [.31, -.2], [.18, -.32], [0, -.36], [-.18, -.32], [-.31, -.2], [-.36, 0], [-.34, .3]].map(([x, z]) => [x * s, z > 0 ? z : z * s]), ...o }); k.loft([D(0, .78), D(.13, 1), D(.6, 1, { hi: true }), D(.72, .76)], { m: 'main' })
  k.mirror(() => { k.at(.44, .37, .27, () => k.box(.2, .82, .1, { b: .03 })); k.one(() => { for (const y of [.06, .37, .68]) A.on(k, [.45, y, .22], [0, 0, -1], () => nut(k, .05)) }) })
  k.one(() => { for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.at(Math.sin(a) * .15, 1.28, Math.cos(a) * .15, () => k.rod(.018, .34, { axis: 'y', foot: true, n: 5, m: 'frame' })) } })
  k.at(0, 1.62, 0, () => { k.lathe([[.24, -.02], [.24, .01], [0, .012]], { n: 14, m: 'metal', hi: [1] }); k.lathe([[.22, -.02], [0, -.02]].reverse(), { n: 10, m: 'metal' }); k.one(() => { for (let i = 0; i < 6; i++) k.at(Math.sin(i * PI / 3) * .16, .013, Math.cos(i * PI / 3) * .16, () => k.lathe([[.035, .004], [0, .004]], { n: 6, m: 'ink' })) }) })
}
/** What only a command tank has on its hull: the star aerial in a pot sunk into the right edge of the roof, a bare aerial stub at the same place on the left, before the pot the chimney of the generator with its cap and the two clasps for a tall mast, and across the back wall the slanted tube that holds the star aerial on the march. */
function commandGear1(k) {
  k.at(-2.28, 3.07, -1.5, () => starAerial(k, { sunk: true })); k.at(2.3, 3.07, -1.5, () => k.lathe([[.13, 0], [.13, .06], [.08, .09], [.08, .22], [.035, .25], [.03, .52], [0, .52]], { n: 9, m: 'frame', hi: [1] }))
  k.at(-2.2, 3.07, -.72, () => k.lathe([[.06, 0], [.055, .02], [.055, .17], [.035, .17], [.035, .1]], { n: 8 })); k.at(-2.2, 3.07, -.98, () => k.lathe([[.05, 0], [.08, .03], [.08, .12], [.04, .16], [0, .16]], { n: 8, hi: [2] }))
  k.at(-2.6, 3.12, -.67, () => { k.box(.12, .09, .2, { foot: true, b: .02 }); k.at(-.02, .08, .02, () => k.lathe([[.1, -.13], [.1, .13], [.07, .13], [.07, .05]], { axis: 'z', n: 10, hi: [1] }), [.6, 0, 0]); k.at(-.1, .08, .16, () => k.rod(.022, .3, { m: 'metal', n: 5 }), [.5, 0, 0]) }); k.at(-2.77, 2.56, -.67, () => k.lathe([[0, 0], [.08, 0], [.09, .17], [.06, .17], [.06, .08], [0, .08]], { n: 9, hi: [2] }))
  // the tube: from the left upper corner of the back wall down to its middle, a wide cap at its upper end, four feet
  const P = (y, out) => [1.53 - (2.96 - y) * .274, y, BACK(y) - out]; k.tube([P(1.02, .17), P(2.7, .17)], .075, { n: 9, m: 'main' }); k.tube([P(2.66, .17), P(3.0, .17)], .115, { n: 10, m: 'main' }); for (const y of [2.78, 2.55, 1.35, 1.14]) A.on(k, P(y, .06), BN, () => A.brick(k, .2, .14, .07))
}
/** What lies on it. mid: as in the winter of 1943-44: one lamp in the middle and no air filters, as on the late one, but the straight exhausts with their whole shields, and with nose: spare links across the front. mortar: only what a Sturmtiger keeps of it: the engine deck and the back. */
export function deck1(k, { late, mid = false, nose = mid, jack = true, command = false, mortar = false, army }) {
  if (!mortar) {
  // the driver's visor on the left: a slab that slides between two blocks over a sill; the machine gun on the right
  face(k, .9, 2.61, () => { k.mirror(() => k.at(.42, 0, 0, () => k.plate(rect(.24, .5, .04), .16, { b: .035 }))); k.at(0, 0, .02, () => k.box(.6, .04, .4, { m: 'ink', b: 0, foot: true })); k.at(0, .02, .13, () => k.plate(rect(.62, .2, .03), .17, { b: .04 })); k.at(0, 0, -.2, () => k.plate(rect(1.02, .15, .03), .24, { b: .04 })) })
  face(k, -.95, 2.69, () => A.ballMount(k, { r: .32, hood: true, lean: .14 }))
  if (late || mid) k.at(0, 3.08, 3.9, () => { A.brick(k, .24, .14, .16); k.at(0, .02, 0, () => A.lamp(k, .17)) }); else k.mirror(() => k.at(2.5, NOSE(4.18) - .02, 4.18, () => A.lamp(k, .18, { foot: .24 })))
  // the roof: two round hatches with periscopes, a fan between them, the plate over the engine with its lid, four gratings
  k.at(0, 3.07, 3.38, () => A.mushroom(k, .28, .15)); k.mirror(() => { k.at(1.5, 3.07, 2.94, () => { A.roundHatch(k, .47, { hinge: PI / 2 }); k.at(-.08, .1, .12, () => A.periscope(k, { s: .9, turning: false }), [0, -.5, 0]) }); k.at(1.44, 3.07, 3.52, () => k.tube([[-.16, 0, 0], [-.14, .16, 0], [.14, .16, 0], [.16, 0, 0]], .035, { n: 5, step: 1, m: 'main' })) })
  }
  k.mirror(() => {
    k.at(1.76, 3.07, -2.38, () => { A.louvre(k, 1.64, 1.28, { n: 8, cross: 3 }); k.at(0, .05, .36, () => A.roundHatch(k, .15, { grip: false, hinge: null })) }); k.at(1.76, 3.07, -4.18, () => A.louvre(k, 1.64, .74, { kind: 'cast', n: 4, cross: 4 })); k.at(1.72, 3.07, -3.33, () => { k.plate(rect(.36, .58, .04), .03, { b: .012 }); k.at(0, .02, 0, () => A.roundHatch(k, .15, { grip: false, hinge: null, rimmed: false })) })
  })
  k.at(0, 3.07, -3.55, () => { k.plate(rect(1.74, 2.06, .06), .05, { b: .02 }); k.at(0, .05, .37, () => { k.lathe([[.44, 0], [.44, .07], [.38, .13], [0, .15]], { n: 20, hi: [1] }); if (late || mid) k.at(.3, .1, .28, () => A.brick(k, .2, .12, .3), [0, .8, 0]) }); k.at(.34, .05, -.68, () => A.mushroom(k, .28, .2)); k.at(-.31, .05, -.8, () => A.roundHatch(k, .15, { grip: false, hinge: null })) })
  // tools and cables along both edges; on a command tank those on the right lie closer together, before the chimney and the star aerial
  if (!mortar) {
  k.mirror(() => k.at(2.46, 3.07, .9, () => A.cable(k, [[0, .07, 2.3], [.04, .07, 1.2], [0, .07, 0], [.03, .07, -1.6], [.0, .08, -2.6]])))
  k.at(2.16, 3.07, 1.5, () => A.tool(k, 'rods')); k.at(-2.14, 3.07, command ? 2.08 : 1.85, () => A.tool(k, 'sledge')); k.at(-2.14, 3.07, command ? .72 : .2, () => A.tool(k, 'axe', command ? .9 : 1));  k.at(2.14, 3.07, -.9, () => A.tool(k, 'cutter')); k.at(-2.14, 3.07, command ? -.33 : -1.0, () => A.tool(k, 'extinguisher', command ? .8 : 1)); k.at(-.66, 3.07, 3.36, () => A.tool(k, 'block', .8))
  A.on(k, [-.05, NOSE(4.5), 4.5], [0, .985, .17], () => { A.tool(k, 'shovel', 1.05); k.at(.35, 0, -1.02, () => A.handle(k, .5), [0, PI / 2, 0]) }, [1, 0, 0])
  // the thin cable for changing tracks, looped along the left side in its clips; over the ridged paste only the clips
  k.at(2.69, 0, 0, () => { const c = p => late || mid || k.tube(p.map(([z, y]) => [.035, y, z]), .024, { n: 4, m: 'frame', step: 2 }); c([[3.3, 2.88], [3.42, 2.8], [3.3, 2.73], [2.5, 2.77], [.9, 2.86], [-1.6, 2.84], [-4.1, 2.86]]); c([[3.3, 2.88], [2.6, 2.92], [.9, 2.92], [-1.6, 2.93], [-4.1, 2.94]]); c([[.6, 2.72], [.75, 2.66], [.6, 2.6], [-1.6, 2.6], [-4.0, 2.56]]); k.one(() => { for (const [z, y, h] of [[2.7, 2.84, .24], [1.3, 2.88, .16], [-1.1, 2.88, .2], [-2.6, 2.89, .2], [-3.9, 2.9, .2], [-2.0, 2.6, .1], [-3.8, 2.57, .1]]) k.at(.03, y, z, () => A.brick(k, .07, h, .07)) }) })
  }
  // the back: two upright exhausts, the lid of the starter between them, the round cover and the coupling below
  const lean = (x, y, out, fn) => k.at(x, y, BACK(y) - out, fn, [-.125, 0, 0])
  k.mirror(() => (mortar ? lean(.65, 1.6, .32, () => openExhaust(k)) : late ? lean(.66, 1.52, .3, () => lateExhaust(k)) : lean(.635, 1.46, .22, () => A.exhaust(k, { r: .225, h: 1.76, shield: 'full' }))))
  rear(k, 0, 2.66, () => { k.plate([[0, .38], [.2, .12], [.2, -.12], [0, -.38], [-.2, -.12], [-.2, .12]], .07, { b: .03 }); k.at(0, .07, 0, () => k.lathe([[.07, 0], [0, .01]], { n: 8, m: 'ink' })); for (const z of [.25, -.25]) k.at(0, .07, z, () => nut(k, .05)) })
  rear(k, 0, 1.4, () => k.lathe([[.21, 0], [.21, .05], [.17, .08], [0, .09]], { n: 14, hi: [1] })); rear(k, 0, 1.06, () => { k.box(.2, .16, .16, { foot: true, b: .03 }); k.at(-.12, .1, 0, () => k.rod(.035, .24, { axis: 'x', n: 6, m: 'metal' })) })
  k.mirror(() => rear(k, 1.3, 1.36, () => { k.plate([[0, .26], [.15, .1], [.15, -.1], [0, -.26], [-.15, -.1], [-.15, .1]], .05, { b: .02 }); k.lathe([[.13, .04], [.12, .14], [.05, .19], [0, .19]], { n: 10 }) }))
  if (jack) rear(k, -1.85, 2.24, () => A.tool(k, 'jack', .9), [1, 0, 0]); rear(k, 2.25, 2.18, () => k.at(0, .03, .16, () => { k.box(.74, .4, .34, { b: .03, foot: true }); k.one(() => { for (const x of [-.18, .18]) k.at(x, .41, 0, () => A.brick(k, .06, .03, .36, { m: 'frame' })) }) }))
  if (!late && !mid) feifel(k)
  if (mortar) return
  k.mirror(s => A.on(k, [s > 0 ? 2.74 : 2.68, s > 0 && !late ? 2.83 : 2.8, late || mid ? .4 : -.05], [1, 0, 0], () => A.wrapMark(k, army, .24)))
  if (command) commandGear1(k); else k.at(-2.36, 3.07, -1.5, () => A.aerial(k, 1.9))
  if (nose) {
    // twelve links hang side by side over the nose, held by a bar
    A.on(k, [0, 1.74, 5.14], [0, -.39, .92], () => { A.spareTrack(k, 12, A.castLink({ guides: 2, pockets: 2, teeth: 0 }), 1.06, .222, { bar: false }); k.at(0, .19, .3, () => A.brick(k, 2.78, .07, .08, { m: 'main' })) })
  }
}
/** The horseshoe turret with its flat roof that falls to the front: its outline [x, z] and its walls. */
const RING1 = [[0, 2.08], [1.39, 2.08], [1.66, 1.32], [1.85, .69], [1.94, .1], [1.88, -.5], [1.66, -1.02], [1.28, -1.45], [.72, -1.78], [0, -1.89]]
export function turret1(k) {
  const roof = (x, z) => (z > .69 ? 1.36 - (z - .69) * .155 : 1.36)
  k.lathe([[1.6, -.02], [1.6, .16]], { n: 28, m: 'frame' })
  A.shell(k, [A.slice(RING1, .14), A.slice(RING1, roof)], { b: .06, floor: false })
}
/** A peg with a collar, for the hooks of a crane. */
const peg = k => { k.lathe([[.15, 0], [.12, .05], [.075, .06], [.075, .17], [.11, .18], [.11, .22], [0, .23]], { n: 10, hi: [1, 5] }) }
/** What sits on the turret. late: all of 1944. mid: the new turret of July 1943 on: the cast cupola and the fan in the middle, but still the thin lid of the loader. mg: a machine gun on the rail of the cupola. bin: the box on the back. spare: links on its sides, five on the left and two on the right. */
export function fittings1(k, { late: last, mid = false, mg = false, bin = true, spare = true }) {
  const late = last || mid
  if (late) k.at(.92, 1.36, -.66, () => A.castCupola(k, { r: .72, h: .3, mg })); else k.at(.92, 1.36, -.66, () => A.drumCupola(k))
  // the loader's hatch on the right, broader than long, with its hinges in front
  k.at(-1.06, 1.36, -.12, () => A.boxHatch(k, .72, .98, { h: last ? .14 : .09 }), [0, -PI / 2, 0]); k.at(...(late ? [0, 1.33, .95] : [-.92, 1.36, -1.18]), () => A.mushroom(k, .28, .16))
  if (late) { k.at(-.92, 1.36, -1.14, () => A.roundHatch(k, .2, { grip: false, hinge: null })); k.at(-1.0, 1.3, .74, () => A.periscope(k)) }
  // the bin on the back, round like the turret
  if (bin) A.arc(k, [1.86, 2.62], [.22, 1.2], [PI - .46, PI + .46], { axis: 'y', n: 6 }); if (bin) for (const [a, b] of [[-.48, -.13], [.13, .48]]) A.arc(k, [1.93, 2.68], [1.18, 1.3], [PI + a, PI + b], { axis: 'y', n: 3 })
  // the third peg to lift it by is at the back, in the gap of the box
  if (bin) k.at(0, 1.2, -2.06, () => { A.brick(k, .34, .02, .3, { m: 'ink', foot: true }); k.at(0, .02, .16, () => peg(k), [-PI / 2, 0, 0]) }); else A.on(k, [0, 1.0, -1.88], [0, 0, -1], () => peg(k))
  k.mirror(s => {
    // slits, ports and the pegs to lift it by
    A.on(k, [1.76, .82, 1.02], [.95, 0, .3], () => { k.lathe([[.2, 0], [.2, .04], [.16, .07], [0, .07]], { n: 14, hi: [1] }); k.at(0, .075, 0, () => k.box(.05, .02, .22, { m: 'ink', b: 0 }), [0, PI / 2, 0]) })
    A.on(k, [1.41, .62, 1.97], [1, 0, .2], () => peg(k))
    if (!late) k.at(1.78, 1.02, 1.16, () => A.smokeTubes(k), [0, .3, 0])
    const port = s < 0; A.on(k, [1.5, .72, -1.24], [1.3, 0, -1.06], () => (port ? (k.lathe([[.4, 0], [.4, .06], [.36, .1], [0, .11]], { n: 22, hi: [1] }), k.at(0, .06, -.4, () => k.box(.5, .12, .14, { b: .03 }))) : late ? null : (k.lathe([[.3, 0], [.3, .06], [.26, .1], [0, .1]], { n: 18, hi: [1] }), k.at(0, .1, 0, () => k.box(.14, .08, .28, { b: .03 })))))
    if (late && spare) for (const [x, z, n] of s < 0 ? [[1.93, .3, [1, 0, .06]], [1.93, 0, [1, 0, 0]]] : [[1.93, .06, [1, 0, -.02]], [1.91, -.24, [1, 0, -.1]], [1.86, -.53, [1, 0, -.27]], [1.74, -.8, [1, 0, -.42]], [1.6, -1.06, [1, 0, -.62]]]) A.on(k, [x, .76, z], n, () => A.spareTrack(k, 1, A.castLink({ guides: 2 }), 1.2, .24, { bar: false }))
  })
}
/** The 88 mm L/56, from the trunnions on: y = 0 is the axis of the barrel. Its shield is A.slabMantlet. */
export function gun1(k, { late, number }) {
  let tip; k.moving('recoil', [0, 0, 1], () => {
    A.barrel(k, [[.6, .29], [1.88, .28], [1.9, .22], [3.26, .205], [3.32, .165], [late ? 6.12 : 5.98, .135]], { open: false }); const on = k.piece; if (number) for (const s of [1, -1]) A.on(k, [s * .255, .02, 1.42], [s, .08, 0], () => tankNumber(k, number, .34, { m: 'ink', on }))
    tip = late ? A.brake(k, 6.1, .135, { R: .2, l: .72 }) : A.brake(k, 5.96, .135, { R: .26, l: .92 })
  })
  return { mouth: [[0, 0, tip]] }
}
const tiger1 = (late, mid = false, command = false) => (rig, u) => {
  const o = { late, mid, command, number: command && 'I', mg: mid && !command, nose: mid || u.army === 'dak', army: u.army }, camo = command ? [A.bands({ width: 1.1, gap: 2.3, slant: 1.0, wave: .8, seed: 17 }), A.bands({ width: .9, gap: 2.5, slant: 1.0, wave: .8, seed: 17, m: 'trim', at: 1.6 })] : mid ? camo43(21, 1.8, .3) : late ? camo43(3) : u.army === 'dak' ? [A.patches({ size: 3, cover: .42, seed: 4, m: 'panel' })] : [], c = { camo, paste: late || mid }
  A.tigerGear(rig, { steel: late })
  rig.add('body', null, k => { A.prism(k, [[4.2, 2.3], [4.2, .76], [-4.2, .76], [-4.5, 1.1], [-4.5, 2.3]], { w: 3.24, b: 0 }); A.coat(k, c, () => hull1(k, o)); A.coat(k, { camo }, () => deck1(k, o)) })
  const tur = rig.node(null, [0, 3.07, 0]), g = rig.node(tur, [0, .6, 2.1])
  rig.add('turret', tur, k => { A.coat(k, { ...c, off: [3, 0, 9] }, () => turret1(k, o)); A.coat(k, { camo, off: [3, 0, 9] }, () => fittings1(k, o)); if (command) k.at(-.62, 1.36, -1.46, () => A.aerial(k, 3.4, { r: .026, foot: .22 })) })
  // a command tank has no machine gun beside its gun: a plug closes the hole
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { ...c, off: [5, 1, 2] }, () => { A.slabMantlet(k, { two: !late }); if (command) k.at(-2.66 * .293, .1, .27, () => k.lathe([[.12, 0], [.12, .035], [.06, .05], [0, .05]], { axis: 'z', n: 12, hi: [1] })) }); A.coat(k, { camo, off: [5, 1, 2] }, () => { r = gun1(k, o) }); return r })
  return { tur }
}
// Tiger I, early: upright box hull, broad rubber-tyred dish wheels, horseshoe turret with the tall drum cupola, smoke tubes, two lamps, big muzzle brake, air filters at the back.
models['de-tiger-1-early'] = { family: 'de-tiger', real: true, paint: { ...STEEL, main: '#69727a', panel: '#59626a', trim: '#8a6a48' }, paints: { dak: { main: '#bf9d60', panel: '#8d8a62', trim: '#8a6a48' } }, build: tiger1(false) }
// Tiger I, late: the same box and turret, but all-steel wheels, the low cast cupola, one lamp in the middle, a slim muzzle brake, spare links on the turret and ridged paste under three colours.
models['de-tiger-1-late'] = { family: 'de-tiger', real: true, paint: YELLOW, build: tiger1(true) }

// Tiger I, mid (winter of 1943-44): ridged paste and the low cast cupola with its machine gun, but still rubber-tyred dish wheels, plates along the sides, the big muzzle brake and two sight holes; one lamp in the middle, spare links across the nose.
models['de-tiger-1-mid'] = { family: 'de-tiger', real: true, paint: YELLOW, build: tiger1(false, true) }

// Command Tiger (Sd.Kfz. 267), one of the two mid Tigers with the numbers I and II that heavy battalion 505 got in April 1944: the mid Tiger with a star aerial on the right edge of the hull roof, a 2 m rod at the back of the turret roof, a slanted tube across the back wall, no machine gun beside the gun, and its number on the sleeve of the barrel.
models['de-tiger-1-command'] = { family: 'de-tiger', real: true, paint: YELLOW, build: tiger1(false, true, true) }

// ---------------------------------------------------------------- Tiger (P). Here z = 0 is the middle of its six road wheels; the turret ring is at RINGP.
/** DECKP: the roof of the hull. SLOPE: where it starts to fall to the back; slopeP(z): its height there. NP: the way the slope looks. */
const DECKP = 3.09, SLOPE = -3.44, RINGP = 1.5, slopeP = z => DECKP - (SLOPE - z) * .354, NP = [0, .943, -.334]
/** The front plate: how far forward at height y, and the way it looks. NOSEP: the plates of the nose. */
const FACEP = y => 4.24 - (y - 2.31) * .205, FNP = [0, .201, .98], GUARDP = [[5.12, 2.43], [4.07, 2.39], [3.32, 1.9], [-3.47, 1.9], [-5.23, 2.42]]
/** The hull of the Tiger (P): a box that stands out over the tracks, with a cut corner on each side in front, and at the back walls that fold in and a roof that falls away. */
export function hullTP(k) {
  A.prism(k, [[4.0, 2.33], [5.35, 2.19], [5.82, 1.36], [5.4, .86], [-5.1, .86], [-5.44, 1.02], [-5.44, 2.2], [-4, 2.3]], { w: 3.38 }); A.prism(k, [[-5.5, 2.0], [-5.5, .98], [-5.3, .98], [-5.3, 2.0]], { w: 3.56, b: .02 })
  const at = (y, f) => A.slice([[0, f], [1.88, f], [2.74, 3.19], [2.74, SLOPE], [1.78, -5.5], [0, -5.5]], y); A.shell(k, [at(1.88, 4.24), at(2.31, 4.24), at((x, z) => (z < SLOPE - .1 ? slopeP(z) : DECKP), FACEP(DECKP))], { b: .045 }); const wall = k.piece
  k.mirror(() => {
    // the ledge: level over the front wheel, down behind it, level, up again at the back; then the flaps before and behind the track
    const S = (a, b, x0, x1) => sheet(k, [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], .05); for (let i = 0; i < 4; i++) S(GUARDP[i], GUARDP[i + 1], i === 2 ? 2.66 : 1.66, 2.9)
    S([5.14, 2.43], [5.86, 2.03], 1.72, 2.9); S([-5.25, 2.42], [-5.95, 2.0], 1.72, 2.9); k.one(() => { for (const x of [2.0, 2.62]) { A.on(k, [x, 2.45, 5.2], [0, .9, .43], () => A.brick(k, .24, .05, .2, { foot: true })); A.on(k, [x, 2.44, -5.31], [0, .9, -.43], () => A.brick(k, .24, .05, .2, { foot: true })) } })
    // the side plates run on past the nose; a bent bar on each to tow by
    k.at(1.62, 0, 0, () => A.prism(k, [[4.3, 2.3], [5.42, 2.24], [5.93, 1.42], [5.74, 1.12], [5.3, .95], [4.3, 1.0]], { w: .15, b: .025 })); k.tube([[1.6, 1.78, 5.74], [1.42, 1.8, 5.8], [1.28, 1.79, 5.79], [1.2, 1.76, 5.7], [1.2, 1.74, 5.5]], .062, { n: 7, step: 2, m: 'main' })
    // half-round eyes under the side walls
    for (const z of [2.86, -2.95]) { k.at(2.6, 1.84, z, () => lx(k, [[.25, 0], [.25, .1], [0, .1]], { n: 16, hi: [1] })); k.at(2.7, 1.73, z, () => lx(k, [[.07, .002], [0, .002]], { n: 9, m: 'ink' })) }
    // the round plug in each cheek with its slot, and the large welded disc on the side wall
    A.on(k, [2.31, 2.72, 3.635], [.72, 0, .695], () => { k.lathe([[.25, 0], [.25, .03], [.2, .05], [.19, .1], [.12, .15], [0, .17]], { n: 18, hi: [1], soft: false }); k.at(0, .165, 0, () => A.brick(k, .22, .03, .045, { m: 'ink' })) }); painted(k, wall, () => A.on(k, [2.742, 2.64, 2.62], [1, 0, 0], () => k.lathe([[.3, 0], [.28, .006], [0, .006]], { n: 22 })))
  })
}
/** What lies on it: visor, machine gun in its ball, lamps, the air intakes in raised frames, the louvres on the slope at the back, towing rings, spare links and tools. */
export function deckTP(k) {
  const face = (x, y, fn) => A.on(k, [x, y, FACEP(y)], FNP, fn), slope = (x, z, fn) => A.on(k, [x, slopeP(z), z], NP, fn)
  // the visor: two blocks, a thin bar above and a slab below, two dark slits between them; two drilled holes for the periscope above
  face(1.0, 2.7, () => { k.mirror(() => k.at(.53, 0, 0, () => k.plate(rect(.26, .54, .04), .17, { b: .035 }))); k.at(0, 0, 0, () => A.brick(k, .82, .06, .46, { m: 'ink', foot: true })); for (const [z, h] of [[.19, .13], [0, .1], [-.19, .13]]) k.at(0, .02, z, () => k.plate(rect(.84, h, .02), .13, { b: .025 })) })
  face(1.0, 2.985, () => k.one(() => { for (const x of [-.11, .11]) k.at(x, 0, 0, () => { k.lathe([[.05, 0], [.05, .03], [0, .03]], { n: 9, m: 'ink' }); k.at(0, .03, .05, () => A.brick(k, .13, .05, .03)) }) }))
  face(-1.17, 2.74, () => { k.lathe([[.4, 0], [.39, .05], [.34, .07], [.33, .15], [.26, .27], [.14, .33], [0, .34]], { n: 22, soft: false, hi: [1] }); k.at(0, .24, .02, () => { k.box(.34, .2, .3, { b: .03 }); k.at(0, .105, 0, () => { A.brick(k, .24, .02, .2, { m: 'ink', b: 0 }); k.lathe([[.055, .0], [.055, .1], [.036, .12], [.036, .34], [0, .34]], { n: 8, m: 'frame' }) }) }, [-.2, 0, 0]) })
  k.mirror(() => k.at(2.38, 2.41, 4.34, () => { k.lathe([[.09, 0], [.06, .05], [.045, .28]], { n: 8 }); k.at(0, .1, 0, () => A.lamp(k, .165, { foot: 0 })) }))
  // the deck behind the turret: joints, two fillers, two low boxes, and the intakes on both sides under mesh; the outer slope of each frame has ten notches
  k.one(() => { for (const z of [-.68, -2.43, SLOPE + .03]) k.at(0, DECKP + .004, z, () => A.brick(k, z === -2.43 ? 3.2 : 5.3, .012, .03, { m: 'ink' })); for (const x of [-1.62, 1.62]) k.at(x, DECKP + .004, -2.05, () => A.brick(k, .03, .012, 2.75, { m: 'ink' })) })
  k.mirror(() => {
    k.at(1.0, DECKP, -1.57, () => A.roundHatch(k, .2, { grip: false, hinge: null })); k.at(.62, DECKP, -2.92, () => { k.box(.6, .12, .44, { foot: true, b: .03 }); k.at(0, .12, 0, () => A.handle(k, .2)) })
    k.at(2.19, DECKP, -1.98, () => { k.loft([{ y: 0, p: rect(1.08, 2.78) }, { y: .18, p: rect(.84, 2.5).map(([x, z]) => [x - .07, z]), hi: true }]); k.at(-.07, .175, 0, () => A.louvre(k, .78, 2.44, { kind: 'mesh', n: 17, cross: 5, rim: .07, h: .03 })); k.one(() => { for (let i = 0; i < 10; i++) k.at(.445, .09, 1.14 - i * .2533, () => A.brick(k, .1, .05, .11, { m: 'ink' }), [0, 0, -.77]) }) })
    // hinges of the plate on the slope, its two louvres side by side, a lip under them
    k.at(.86, DECKP + .03, SLOPE - .02, () => k.rod(.05, .3, { axis: 'x', n: 7, m: 'main' })); slope(.86, -4.94, () => A.louvre(k, 1.66, 1.1, { n: 5, cross: 1 })); k.tube([[1.72, 2.37, -5.5], [-.01, 2.37, -5.5]], .075, { n: 8, m: 'main' })
    // rings to tow it by, and the bar between them that holds the spare links
    k.at(1.22, 1.6, -5.68, () => { lx(k, [[.1, -.08], [.25, -.07], [.25, .07], [.1, .08], [.1, -.08]], { n: 16, hi: [1] }); k.at(0, 0, .14, () => A.brick(k, .14, .3, .2)) })
  })
  slope(0, -3.96, () => A.brick(k, .9, .05, .04)); A.on(k, [0, 1.6, -5.5], [0, 0, -1], () => { A.spareTrack(k, 9, A.castLink({ guides: 1, pockets: 3, high: .09, teeth: 0 }), 1.05, .222, { bar: false }); k.at(-1.2, .22, 0, () => k.rod(.06, 2.4, { axis: 'x', n: 8, m: 'main' })) })
  // on both walls a cable folded double: its two eyes in front, its loop at the back
  k.mirror(() => k.at(2.79, 0, 0, () => { A.cable(k, [[0, 2.68, 2.6], [.02, 2.38, 2.2], [0, 2.26, 1.3], [0, 2.23, -.4], [0, 2.36, -1.4], [0, 2.78, -2.3], [0, 2.9, -2.8], [0, 2.78, -3.2], [0, 2.5, -3.3], [0, 2.2, -3.05], [0, 2.1, -2.5], [0, 2.12, -1.5], [0, 2.15, -.4], [0, 2.16, 1.3], [.02, 2.22, 2.2], [0, 2.38, 2.62]], { r: .045, step: 2 }); k.one(() => { for (const z of [1.95, .6, -.9]) k.at(0, 2.2, z, () => A.brick(k, .12, .2, .08)) }) }))
  // the two cleaning rods low on the left wall, in their clips
  k.at(2.79, 0, 0, () => { for (const [y, a, b] of [[2.04, -3.3, 2.7], [1.97, -3.3, .7]]) k.at(.02, y, a, () => k.rod(.033, b - a, { n: 6, b: 0, m: 'trim' })); k.one(() => { for (const z of [2.5, .6, -1.2, -3.1]) k.at(0, 2.0, z, () => A.brick(k, .13, .17, .09)) }) })
  // in the corners behind the walls: the sledge, the jack and its block, a bar along the edge of the slope
  const low = (x, z, fn) => A.on(k, [x, 1.93 + Math.max(0, -3.47 - z) * .295, z], [0, .959, .283], fn, [0, 0, 1]); low(-2.4, -4.5, () => A.tool(k, 'jack', .95)); k.at(-2.62, 2.72, -3.86, () => k.box(.26, .42, .3, { m: 'trim', b: .04 })); k.tube([[-2.6, 2.72, -3.8], [-2.22, 2.66, -5.3]], .04, { n: 6, m: 'trim' }); k.tube([[-2.66, 3.12, -3.5], [-1.98, 2.66, -5.0]], .035, { n: 6, m: 'metal' })
  low(2.42, -4.1, () => A.tool(k, 'block', .8)); low(2.3, -4.75, () => A.tool(k, 'sledge', .8))
}
/** The turret of the first eight, before the roof of the Tiger I was raised: walls that get lower to the front, and a roof of three plates with a level strip in its middle. */
export function turretTP(k) {
  const side = (x, z) => 1.34 - (z + 1.89) * .053, strip = z => (z > .69 ? 1.37 - (z - .69) * .172 : 1.37), R = RING1.map(([x, z]) => [x, side(x, z), z]), Q = R.map(([x, , z]) => [Math.min(x, .62), strip(z), z])
  k.lathe([[1.6, -.02], [1.6, .16]], { n: 28, m: 'frame' }); A.shell(k, [A.slice(RING1, .14), A.slice(RING1, side)], { b: .05, floor: false })
  const each = fn => k.one(() => k.mirror(() => { A.begin(k); for (let i = 1; i + 1 < R.length; i++) fn(R[i], R[i + 1], Q[i + 1], Q[i]) }))
  each((a, b, c, d) => k.quad([a[0] - .05, a[1], a[2]], [b[0] - .05, b[1], b[2]], c, d, [.1, .99, .03])); each((a, b, c, d) => k.quad(d, c, [0, c[1], c[2]], [0, d[1], d[2]], [0, .99, d[2] > .69 ? .16 : 0]))
}
/** What sits on it: drum cupola, the loader's lid, two ports, the pegs, a pistol port with six bolts and a keyhole on both sides, and the long box behind it. */
export function fittingsTP(k) {
  k.at(.92, 1.24, -.66, () => { k.lathe([[.76, -.06], [.76, .06], [.73, .09]], { n: 24, hi: [1] }); k.at(0, .07, 0, () => A.drumCupola(k)) }); k.at(-1.06, 1.33, -.12, () => A.boxHatch(k, .72, .98), [0, -PI / 2, 0]); k.at(-.9, 1.33, -1.16, () => A.mushroom(k, .26, .14))
  // the box: broad at the back, drawn in to the round wall, its lid falling to the back; a small one hangs over its right edge
  const B = d => A.slice([[0, -1.7], [1.28, -1.7], [1.14, -2.5], [1.06, -3.8], [0, -3.8]].map(([x, z]) => [x && x + d, z < -3 ? z - d : z]), (x, z) => 1.24 + (z + 1.7) * .1 + (d ? .06 : 0)); A.shell(k, [A.slice([[0, -1.7], [1.28, -1.7], [1.14, -2.5], [1.06, -3.8], [0, -3.8]], .3), B(0)], { b: .03 }); k.one(() => { const T = B(.04); A.shell(k, [T.map(([x, y, z]) => [x, y - .12, z]), T], { b: .025 }) }); k.one(() => { for (const x of [-.55, .55]) k.at(x, .92, -3.86, () => A.brick(k, .1, .24, .05, { m: 'frame' })) })
  k.at(-1.24, .98, -2.5, () => k.box(.34, .34, .95, { b: .04 }))
  k.mirror(s => {
    A.on(k, [1.76, .7, 1.02], [.95, 0, .3], () => { k.lathe([[.2, 0], [.2, .04], [.16, .08], [0, .09]], { n: 14, hi: [1] }); k.at(0, .095, 0, () => k.box(.05, .02, .22, { m: 'ink', b: 0 }), [0, PI / 2, 0]) }); A.on(k, [1.41, .63, 1.97], [1, 0, .2], () => peg(k))
    A.on(k, [1.5, .7, -1.24], [1.3, 0, -1.06], () => { k.lathe([[.37, -.05], [.37, .07], [.34, .11], [0, .11]], { n: 22, hi: [1] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = (i + .5) * PI / 3; k.at(Math.sin(a) * .31, .11, Math.cos(a) * .31, () => k.lathe([[.055, 0], [.055, .035], [0, .05]], { n: 7 })) } }); k.at(s * -.09, .112, .03, () => k.plate(A.oblong(.16, .25, .079, 3), .004, { m: 'ink', b: 0 })) })
  })
}
// Tiger (P), the one the army tried in a pine wood in 1942: Porsche's losing design, with the turret of the first eight. Six steel wheels a side between two toothed wheels, no rollers; a box hull with cut front corners whose deck falls away at the back under louvres; the turret of the Tiger I sits far forward, with the drum cupola and a lower roof whose middle strip stands up; a round bolted pistol port on both sides; no smoke tubes, dark grey.
models['de-tiger-p'] = { family: 'de-tiger', real: true, paint: { ...STEEL, main: '#69727a', panel: '#59626a', trim: '#8a6a48' }, build(rig) {
  porscheGear(rig); rig.add('body', null, k => { hullTP(k); deckTP(k) })
  const tur = rig.node(null, [0, DECKP, RINGP]), g = rig.node(tur, [0, .6, 2.1])
  rig.add('turret', tur, k => { turretTP(k); fittingsTP(k) }); rig.main = rig.add('main', g, k => { A.slabMantlet(k, { h: .9 }); return gun1(k, { late: false }) }); return { tur }
} }

// ---------------------------------------------------------------- Bergetiger
/** The gun shield without its gun: a round plate with bolts closes the hole, a slot for a machine gun in it. y = 0 is where the barrel was. */
function closed1(k) {
  A.on(k, [0, .03, .02], [0, 0, 1], () => { k.plate(A.oblong(2.66, .98, .1), .26, { b: .05 }); k.mirror(() => k.at(2.66 * .42, .25, 0, () => A.brick(k, .36, .1, .8)))
    k.lathe([[.6, .24], [.56, .36], [.5, .38]], { n: 20, hi: [1] }); k.lathe([[.5, .36], [.5, .44], [.46, .47], [0, .47]], { n: 20, hi: [1] }); k.one(() => { for (const [x, y] of [[-.26, .33], [.26, .33], [-.41, .02], [.41, .02], [-.3, -.29], [.3, -.29]]) k.at(x, .46, y, () => k.lathe([[.05, 0], [.05, .03], [0, .06]], { n: 7 })) })
    k.at(0, .47, .04, () => k.lathe([[.075, 0], [.075, .015], [0, .015]], { n: 10, m: 'ink' })); k.at(.05, .5, -.12, () => A.brick(k, .05, .1, .36)); k.at(.2, .5, -.31, () => A.brick(k, .34, .1, .05)) })
}
/** A wheel around the X axis with teeth and spokes, seen from both sides: the gear of a winch. */
function cog(k, r, w, { teeth = 24, spokes = 5, m = 'frame' } = {}) {
  const h = w / 2, q = r * .84; k.lathe([[q, -h], [r, -h], [r, h], [q, h], [q, -h]], { axis: 'x', n: 16, m, hi: [2] }); k.lathe([[0, -h * 1.5], [r * .2, -h * 1.5], [r * .2, h * 1.5], [0, h * 1.5]], { axis: 'x', n: 10, m })
  k.one(() => { for (let i = 0; i < spokes; i++) k.at(0, 0, 0, () => k.at(0, r * .5, 0, () => A.brick(k, w * .7, r * .74, r * .13, { m })), [i / spokes * PI * 2, 0, 0]) })
  k.one(() => { for (let i = 0; i < teeth; i++) { const a = i / teeth * PI * 2; k.at(0, Math.cos(a) * (r + .02), Math.sin(a) * (r + .02), () => k.loft([{ y: -.03, p: rect(w, r * .15) }, { y: .06, p: rect(w, r * .08) }], { m, low: false }), [a, 0, 0]) } })
}
/** The hand winch on the back of the turret: two long cheeks, a large gear wheel over a drum, two cranks. y = 0 is the ring. */
function winch(k) {
  k.mirror(() => { k.at(.44, 0, 0, () => { A.prism(k, [[-1.66, 1.46], [-1.8, .62], [-2.5, .78], [-3.72, 1.14], [-3.72, 1.46]], { w: .09, b: .02 }); A.prism(k, [[-1.62, 1.82], [-1.62, .62], [-1.86, .62], [-1.98, 1.46], [-1.8, 1.86]], { w: .15, b: .03 }) })
    k.at(.5, 1.28, -3.5, () => { k.lathe([[.06, 0], [.06, .2], [0, .2]], { axis: 'x', n: 8, m: 'metal' }); k.at(.17, .24, 0, () => A.brick(k, .06, .56, .09, { m: 'metal' })); k.at(.17, .48, 0, () => k.rod(.05, .32, { axis: 'x', n: 5, b: 0, hi: [], m: 'trim' })) }) })
  k.at(0, 1.74, -1.76, () => k.lathe([[0, -.42], [.09, -.42], [.09, -.1], [.16, -.1], [.1, 0], [.16, .1], [.09, .1], [.09, .42], [0, .42]], { axis: 'x', n: 8, m: 'metal' }))
  k.at(.2, 1.42, -2.62, () => cog(k, .5, .14, { teeth: 16 })); k.at(-.42, 1.42, -2.62, () => k.rod(.06, .84, { axis: 'x', n: 8, m: 'metal' }))
  k.at(0, .92, -2.68, () => { k.lathe([[0, -.38], [.4, -.38], [.4, -.32], [.2, -.32], [.2, .26], [0, .26]], { axis: 'x', n: 14, m: 'frame', hi: [1] }); k.lathe([[.27, -.32], [.27, .26]], { axis: 'x', n: 10, m: 'metal' }); k.at(.325, 0, 0, () => cog(k, .48, .1, { teeth: 16 })) })
  k.at(0, 1.28, -3.5, () => k.at(-.44, 0, 0, () => k.rod(.05, .88, { axis: 'x', n: 8, m: 'metal' }))); k.at(0, 1.24, -3.1, () => k.lathe([[0, -.07], [.17, -.07], [.17, .07], [0, .07]], { axis: 'x', n: 9, m: 'frame' }))
}
/** The crane on the roof, its foot at y = 0, z = 0 before the cupola: a thick tube with a slim one in it, a half-round guide for the cable, a prop, and the pulley with its hook. up: how steep it stands. */
const UP = .42
function crane(k) {
  const L = 5.9, at = (z, y) => [0, Math.sin(UP) * z + Math.cos(UP) * y, Math.cos(UP) * z - Math.sin(UP) * y]
  k.mirror(() => k.at(.27, 0, 0, () => A.prism(k, [[-.34, -.3], [.44, -.34], [.16, .2], [-.14, .2]], { w: .09, b: .02 }))); k.at(-.38, 0, 0, () => k.rod(.08, .76, { axis: 'x', n: 9, m: 'metal' }))
  // the prop: two legs from the block over the gun shield
  k.at(0, -.42, 1.42, () => k.box(.92, .24, .42, { b: .04 }), [.15, 0, 0]); k.mirror(() => { k.tube([[.34, -.36, 1.42], [.25, .66, 1.86]], .075, { n: 7 }); k.at(.34, -.26, 1.42, () => A.brick(k, .2, .24, .3)) }); k.at(-.32, ...at(1.98, -.12).slice(1), () => k.rod(.07, .64, { axis: 'x', n: 8, m: 'metal' }))
  k.at(0, 0, 0, () => {
    k.mirror(() => k.at(.17, 0, 0, () => A.prism(k, [[-.18, -.12], [-.1, .16], [1.0, .22], [1.5, .1], [1.5, -.1], [1.0, -.2]], { w: .09, b: .02 })))
    k.lathe([[0, .1], [.17, .1], [.17, 2.98], [.22, 3.0], [.22, 3.2], [.17, 3.22], [.12, 3.22]], { axis: 'z', n: 14, hi: [3, 5] }); k.lathe([[.125, 3.1], [.105, L - .1], [0, L - .1]], { axis: 'z', n: 10 })
    // the half round that the cable runs over
    const half = R => [[1.42, .06], ...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [2.1 - Math.cos(a) * R, .1 + Math.sin(a) * R * .86] }), [2.78, .06]]
    A.prism(k, half(.66), { w: .13, b: .02 }); k.mirror(() => k.at(.09, 0, 0, () => A.prism(k, half(.71), { w: .035, b: 0 })))
    // the head
    k.mirror(() => k.at(.13, 0, 0, () => A.prism(k, [[L - .36, -.13], [L - .36, .13], [L - .02, .22], [L + .16, .06], [L + .1, -.16]], { w: .06, b: .015 }))); k.at(0, .02, L, () => k.lathe([[0, -.1], [.2, -.1], [.15, 0], [.2, .1], [0, .1]], { axis: 'x', n: 14, m: 'metal' })); k.at(0, -.1, 4.7, () => A.brick(k, .12, .24, .16))
  }, [-UP, 0, 0])
  // the cable: from the winch behind the turret over the half round to the head
  const top = at(2.1, .72), head = at(L, .23), tip = at(L + .16, -.06), hang = at(4.7, -.2), hook = [0, tip[1] - 1.5, tip[2] - .3]
  k.tube([[0, .22, -2.1], [0, .84, -.2], [0, top[1] - .16, top[2] - .5], top, at(2.7, .52), at(3.8, .36), head], .036, { n: 4, m: 'frame', step: 2 })
  k.tube([tip, [.02, (tip[1] + hook[1]) / 2, tip[2] - .03], [0, hook[1] + .26, hook[2] + .2]], .036, { n: 4, m: 'frame', step: 2 }); k.tube([hang, [0, hook[1] + .26, hook[2] - .2]], .036, { n: 4, m: 'frame' })
  k.at(...hook, () => {
    k.lathe([[0, -.15], [.33, -.15], [.33, -.1], [.27, 0], [.33, .1], [.33, .15], [0, .15]], { axis: 'x', n: 16, hi: [1, 4] }); k.mirror(() => k.at(.17, -.04, 0, () => A.brick(k, .05, .78, .13))); k.at(-.2, 0, 0, () => k.rod(.07, .4, { axis: 'x', n: 8, m: 'metal' }))
    k.at(0, -.44, 0, () => k.lathe([[.09, -.08], [.12, -.04], [.12, .06], [.07, .1]], { n: 10, m: 'metal' })); k.tube([[0, -.46, 0], [0, -.62, 0], [0, -.7, .12], [0, -.84, .16], [0, -.97, .04], [0, -.95, -.12], [0, -.84, -.18]], .052, { n: 5, m: 'metal', step: 2 })
  })
  return tip
}
// Bergetiger: a mid Tiger with a hand crane instead of its gun: the shield closed by a round bolted plate, a boom of two tubes on the roof with a half-round cable guide, a pulley with a hook, and an open winch with a big gear wheel behind the turret.
models['de-bergetiger'] = { family: 'de-tiger', real: true, paint: YELLOW, build(rig, u) {
  const o = { late: false, mid: true, nose: false, bin: false, spare: false, jack: false, army: u.army }, camo = [A.bands({ width: .85, gap: 2.6, slant: .8, wave: 1.1, seed: 6 }), A.bands({ width: .75, gap: 6.15, slant: .8, wave: 1.1, seed: 6, m: 'trim', at: 1.6 })].map(l => ({ ...l, grain: 1.15 })), c = { camo, paste: true }
  A.tigerGear(rig)
  rig.add('body', null, k => { A.prism(k, [[4.2, 2.3], [4.2, .76], [-4.2, .76], [-4.5, 1.1], [-4.5, 2.3]], { w: 3.24, b: 0 }); A.coat(k, c, () => hull1(k, o)); A.coat(k, { camo }, () => deck1(k, o)) })
  const tur = rig.node(null, [0, 3.07, 0]), off = [2, 0, 5]
  rig.add('turret', tur, k => { A.coat(k, { ...c, off }, () => { turret1(k); k.at(0, .6, 2.1, () => closed1(k)) }); A.coat(k, { camo, off }, () => fittings1(k, o)); winch(k) })
  rig.main = rig.add('main', rig.node(tur, [0, 1.68, .42]), k => { let t; A.coat(k, { camo, off }, () => { t = crane(k) }); return { mouth: [t] } })
  return { tur }
} }

// ---------------------------------------------------------------- Sturmtiger
/** The box instead of a turret. Its front plate lies back 47 degrees: MZ = how far forward it is at height y, RAMP = the way it looks. */
const MZ = y => 4.14 - (y - 2.35) * 1.0586, RAMP = [0, .727, .687], TOP = 4.57, AXIS = [-.4, 3.6, 2.58]
const ramp = (k, x, y, fn) => A.on(k, [x, y, MZ(y)], RAMP, fn)
function box38(k) {
  // four plates and the roof; the sides lean 20 degrees and stand a little out over the hull, the front plate reaches down to the nose
  A.prism(k, [[MZ(2.98) - .2, 2.98, 2.79], [MZ(TOP) - .15, TOP, 2.2], [-1.52, TOP, 2.2], [-1.78, 2.98, 2.79]], { b: .045 })
  A.on(k, [0, 2.35 - .2 * .727, 4.14 - .2 * .687], RAMP, () => k.plate([[-2.77, 0], [2.77, 0], [2.79, .93], [2.2, 3.24], [-2.2, 3.24], [-2.79, .93]], .2, { b: .035 }))
  k.mirror(() => k.at(2.25, 0, 0, () => A.prism(k, [[4.14, 2.35], [4.34, 2.15], [4.2, 2.06], [3.9, 2.06], [3.9, 2.35]], { w: 1.04, b: .03 })))
  A.prism(k, [[4.02, 2.3], [4.06, 2.5], [4.16, 2.51], [4.32, 2.3]], { w: 3.3, b: .02 })
  // the second plate on the nose, smooth between the ends of the side plates
  A.prism(k, [[5.36, 2.19], [5.42, 2.12], [5.03, 1.1], [4.9, 1.1], [5.28, 2.19]], { w: 3.05, b: .02 })
  // a second plate over the front of the side, with its bolts, and the pairs of bolts along the seam
  k.mirror(() => {
    k.at(2.71, 0, 0, () => A.prism(k, [[MZ(2.98) - .03, 2.98], [2.62, 2.98], [2.62, 2.86], [3.42, 2.12], [4.0, 2.1], [MZ(2.3) - .05, 2.3]], { w: .14, b: .025 }))
    const bolt = (x, y, z, r, n = [1, 0, 0]) => A.on(k, [x, y, z], n, () => k.lathe([[r, 0], [r, r * .5], [r * .45, r * 1.1], [0, r * 1.2]], { n: 7 })), S = y => 2.79 - (y - 2.98) * .371
    k.one(() => { bolt(2.78, 2.86, 2.82, .09); bolt(2.78, 2.5, 3.2, .09); for (const z of [2.35, .68, -1.0]) for (const d of [-.11, .11]) { bolt(S(3.24), 3.24, z + d, .06, [1, .37, 0]); bolt(2.68, 2.88, z + d, .06) } })
    k.one(() => { for (const z of [2.0, 1.1, .2, -.7, -2.2, -3.1, -4.0]) k.at(2.71, 2.74, z, () => A.brick(k, .08, .09, .09)) })
    // the plug of the port in the side, the cross, and the ears at the upper corners to lift the box by
    A.on(k, [S(3.95), 3.95, 1.5], [1, .37, 0], () => k.lathe([[.16, 0], [.15, .03], [0, .04]], { n: 14, hi: [1] }))
    for (const [z, d] of [[1.42, 1], [-1.42, -1]]) k.at(2.22, TOP, z, () => A.prism(k, [[-.14 * d, -.14], [.1 * d, -.14], [.2 * d, .0], [.18 * d, .1], [.06 * d, .06], [-.12 * d, .09]], { w: .1, b: .02 }))
  })
}
/** The round housing of the mortar on the front plate: a ball with a wide slot from top to bottom, in which the barrel turns up. */
const BALL = 1.06
function housing38(k) {
  ramp(k, AXIS[0], 3.62, () => k.lathe([[1.17, 0], [1.16, .025], [1.0, .04]], { n: 30, hi: [1] }))
  k.at(...AXIS, () => {
    const arc = (a, b) => Array.from({ length: 7 }, (_, i) => { const x = a + (b - a) * i / 6; return [Math.sqrt(Math.max(0, BALL * BALL - x * x)), x] })
    k.lathe([[.5, .56], ...arc(.56, BALL)], { axis: 'x', n: 30, hi: [1], soft: true }); k.lathe([...arc(-BALL, -.56), [.5, -.56]], { axis: 'x', n: 30, hi: [6], soft: true }); k.lathe([[.6, -.58], [.6, .58]], { axis: 'x', n: 18, m: 'ink' })
  })
}
/** What sits on the box: the ball of the machine gun, the driver's block with its two glasses, the opening of the sight; on the roof the fan, the long hatch for the shells, the round plate of the periscope; behind, the round door and the foot of the crane. */
function fittings38(k, { army }) {
  gunSwell(k, [-1.94, 3.15, MZ(3.15)], RAMP)
  k.at(1.03, 0, 0, () => { A.prism(k, [[MZ(3.15), 3.15], [3.66, 3.13], [3.68, 2.79], [3.5, 2.79]], { w: .82, b: .03 }); k.at(0, 2.95, 3.675, () => { A.brick(k, .6, .19, .02, { m: 'ink' }); k.mirror(() => k.at(.15, 0, .012, () => A.brick(k, .22, .12, .02, { m: 'glass' }))) }); k.at(0, 3.15, 3.5, () => A.brick(k, .86, .05, .42)) })
  ramp(k, 1.19, 3.63, () => { k.plate(rect(.58, .5, .04), .02, { b: .008 }); k.at(0, .02, 0, () => k.plate(rect(.38, .3, .02), .006, { m: 'ink', b: 0 })) })
  k.at(1.36, NOSE(4.85), 4.85, () => A.lamp(k, .16, { foot: .18 }))
  // the roof
  k.at(-1.5, TOP, 1.12, () => { k.lathe([[.43, 0], [.31, .28], [.27, .31], [.24, .28], [0, .28]], { n: 18, hi: [1] }); k.at(0, .28, 0, () => { k.lathe([[.2, .004], [0, .004]], { n: 14, m: 'ink' }); k.lathe([[.14, .008], [0, .012]], { n: 12 }) }) })
  k.at(-.7, TOP, 0, () => {
    k.at(0, 0, .52, () => { k.plate(rect(.96, 1.36, .05), .06, { b: .02 }); k.at(0, .06, -.3, () => A.handle(k)); k.at(0, .06, .36, () => A.handle(k)) }); k.at(0, 0, -.68, () => { k.plate(rect(.96, .98, .05), .06, { b: .02 }); k.at(0, .06, .06, () => { k.lathe([[.24, 0], [.24, .05], [.18, .09], [.1, .1]], { n: 14, hi: [1] }); k.at(0, .1, 0, () => k.rod(.075, .16, { axis: 'z', m: 'frame', n: 8 }), [-.9, 0, 0]) }) })
    k.one(() => { for (const z of [.98, .1, -.32, -1.02]) k.at(-.52, .07, z, () => A.brick(k, .2, .08, .14)) })
  })
  k.at(.1, TOP, -.86, () => { k.lathe([[.4, 0], [.39, .035], [0, .04]], { n: 20, hi: [1] }); k.at(-.05, .04, .12, () => A.periscope(k, { s: 1.05 })) }); k.at(.92, TOP, -.72, () => k.lathe([[.16, 0], [.15, .03], [0, .035]], { n: 12, hi: [1] }))
  // the round door in the back wall, its hinge on the left, and the cross beside it
  const wall = (x, y, fn) => A.on(k, [x, y, -1.52 - (TOP - y) * .1635], [0, .161, -.987], fn)
  wall(0, 3.82, () => { k.lathe([[.53, 0], [.53, .03], [.5, .05], [.46, .05]], { n: 24, hi: [1] }); k.lathe([[.46, .03], [.46, .1], [.42, .13], [0, .14]], { n: 24, hi: [1] }); k.at(0, .14, -.2, () => A.handle(k)) }); wall(.54, 3.82, () => { k.box(.2, .14, .34, { foot: true, b: .03 }); k.at(.06, .12, -.22, () => k.rod(.05, .44, { axis: 'z', n: 7, m: 'metal' })) })
  k.at(0, 0, 0, () => wall(-1.42, 3.74, () => A.wrapMark(k, army, .3))); k.mirror(() => A.on(k, [2.79 - .38 * .371, 3.36, 2.62 - .1], [1, .37, 0], () => A.wrapMark(k, army, .22)))
  // the foot of the crane at the right back corner, and the aerial beside it
  k.at(-1.78, TOP - .16, -1.7, () => k.lathe([[.1, -.1], [.15, -.06], [.15, .24], [.1, .26], [.08, .2]], { n: 12, hi: [2] })); k.at(-1.36, TOP - .08, -1.64, () => { A.brick(k, .2, .1, .24); k.at(0, .04, 0, () => A.aerial(k, 1.5)) })
}
/** The small crane that lifts the shells: a post with a hand winch, a short arm of two bars, a wheel and a hook. y = 0 is its foot. */
function crane38(k) {
  k.lathe([[.075, 0], [.075, 1.0], [.1, 1.02], [.1, 1.12], [0, 1.14]], { n: 9, hi: [3] }); k.at(0, .5, -.16, () => { k.lathe([[0, -.13], [.15, -.13], [.15, -.09], [.09, -.09], [.09, .09], [.15, .09], [.15, .13], [0, .13]], { axis: 'x', n: 10, m: 'frame' }); k.at(-.2, -.07, 0, () => A.brick(k, .03, .24, .05, { m: 'metal' })); k.at(-.26, -.17, 0, () => k.rod(.022, .12, { axis: 'x', n: 5, m: 'metal' })) })
  const H = [.62, 1.62, .62]; for (const d of [-.05, .05]) k.tube([[d, 1.0, .02], [H[0] + d, H[1], H[2]]], .032, { n: 5, m: 'main' }); k.tube([[0, .7, .06], [H[0] * .5, 1.29, H[2] * .5]], .028, { n: 5, m: 'main' })
  k.at(...H, () => k.lathe([[0, -.05], [.1, -.05], [.07, 0], [.1, .05], [0, .05]], { axis: 'x', n: 10, m: 'metal' }), [0, -.78, 0]); k.tube([[0, .56, -.1], [.04, 1.16, .08], [H[0], H[1] + .09, H[2]]], .014, { n: 3, m: 'frame' }); k.tube([[H[0] + .05, H[1], H[2] + .06], [H[0] + .05, .82, H[2] + .06]], .014, { n: 3, m: 'frame' })
  k.at(H[0] + .05, .82, H[2] + .06, () => k.tube([[0, 0, 0], [0, -.12, 0], [.07, -.2, 0], [.02, -.28, 0], [-.07, -.24, 0]], .026, { n: 5, m: 'metal', step: 2 }))
}
/** The 38 cm mortar: a short wide barrel in a cast coat that flares to a shield over its housing, a broad collar at the mouth with a ring of 32 gas holes. The middle of the ball is 0, z runs along the barrel. */
function gun38(k) {
  k.lathe([[.3, -.52], [.8, -.5], [.84, -.44], [.84, .44], [.8, .5], [.3, .52]], { axis: 'x', n: 24, hi: [1, 3] })
  A.on(k, [0, 0, 0], [0, 0, 1], () => { const at = (y, r, low = .74) => ({ y, p: Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 2; return [Math.sin(a) * r, Math.max(Math.cos(a) * r, -Math.max(low, 0))] }) }); k.loft([at(.48, .93), { ...at(.6, .99), hi: true }, at(.72, .9), at(.86, .74), at(1.02, .6), at(1.2, .51), at(1.4, .47), at(1.76, .465)], { top: false, low: false }) })
  k.lathe([[.465, 1.74], [.58, 1.79], [.63, 1.83], [.63, 1.96], [.605, 1.985], [.325, 1.985]], { axis: 'z', n: 28, hi: [3] }); k.lathe([[.325, 1.985], [.325, 1.3]], { axis: 'z', n: 24, m: 'frame' }); k.lathe([[.325, 1.31], [0, 1.31]], { axis: 'z', n: 16, m: 'ink' })
  k.one(() => { for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2; k.at(Math.sin(a) * .415, Math.cos(a) * .415, 1.987, () => k.lathe([[.026, .004], [0, .004]], { axis: 'z', n: 5, m: 'ink' })) } })
  k.at(0, -.56, 1.7, () => A.brick(k, .2, .16, .2)); k.mirror(() => A.on(k, [.46, .1, 1.6], [1, .2, 0], () => k.lathe([[.07, 0], [.07, .06], [0, .08]], { n: 6 })))
  return { mouth: [[0, 0, 2]] }
}
// Sturmtiger, one of the eighteen of the assault mortar companies (winter 1944-45): a rebuilt Tiger hull with plates along its sides and steel wheels, a slab-sided box whose thick front plate lies back 47 degrees, and out of a ball in it, a little right of the middle, the short 38 cm rocket mortar with its ring of gas holes; no counterweight round the mouth, as on the ones found in 1945.
models['de-sturmtiger'] = { family: 'de-tiger', real: true, paint: YELLOW, build(rig, u) {
  const o = { late: false, mid: true, mortar: true, jack: false, army: u.army }, camo = [A.patches({ size: 1.7, cover: .36, seed: 9, m: 'panel' }), A.patches({ size: 1.6, cover: .3, seed: 14, m: 'trim' })]
  A.tigerGear(rig, { steel: true })
  rig.add('body', null, k => {
    A.prism(k, [[4.2, 2.3], [4.2, .76], [-4.2, .76], [-4.5, 1.1], [-4.5, 2.3]], { w: 3.24, b: 0 })
    A.coat(k, { camo, paste: true }, () => hull1(k, o)); A.coat(k, { camo }, () => { deck1(k, o); box38(k); housing38(k); fittings38(k, o); k.at(-1.78, TOP + .06, -1.7, () => crane38(k)) })
    // the cable hangs in a wide loop on the left wall
    const S = (z, y, d = .06) => [(y > 3 ? 2.79 - (y - 2.98) * .371 : 2.7) + d, y, z]; A.cable(k, [[1.5, 3.12, -2.5], [2.5, 3.13, -2.1], S(-1.5, 3.0, .12), S(-.7, 2.72, .12), S(.4, 2.66, .12), S(1.15, 3.0, .12), S(1.4, 3.6), S(1.15, 4.2), S(.6, 4.42), S(-.1, 4.36), S(-.9, 4.0), S(-1.5, 3.55, .1), [1.9, 3.3, -2.15], [1.2, 3.13, -2.4]], { r: .045, step: 2 }); for (const [z, y] of [[1.0, 4.3], [-.1, 4.36]]) A.on(k, S(z, y, .02), [1, .37, 0], () => A.brick(k, .06, .16, .2))
  })
  rig.main = rig.add('main', rig.node(null, AXIS), k => { let r; A.coat(k, { camo, off: [0, 3, 4] }, () => { r = gun38(k) }); return r })
} }

// ---------------------------------------------------------------- Tiger II
/** How far the leaning side plate is from the middle at height y. */
const lean = y => 2.34 + (3.42 - y) * .47
/** The hull that Tiger II and Jagdtiger share: sloped plates all round. long: how much longer it is behind (Jagdtiger .44). box: [[z, y]...] from back to front, a fixed box that stands on it with one plate for hull side and box side. bare: what draws the fenders and aprons (to leave them without paste). Gives the id of that plate, for signs painted on it. */
export function hull2(k, { long = 0, box = [], bare = fn => fn() } = {}) {
  A.prism(k, [[5.1, 2.71], [6.12, 1.92], [5.3, .88], [4.9, .88], [4.9, 2.71]], { w: 3.44 })
  A.prism(k, [[-4.4, 2.1], [-4.4, .88], [-4.62 - long, .88], [-5.3 - long, 2.1]], { w: 3.44, b: 0 })
  A.prism(k, [[4.2, 3.42, 2.34], [5.1, 2.71, lean(2.71)], [5.1, 2.25, lean(2.25)], [-5.36 - long, 2.2, lean(2.2)], [-6.05 - long, 3.42, 2.34], ...box.map(([z, y]) => [z, y, lean(y)])], { b: .06 }); const on = k.piece
  k.mirror(() => {
    // the fender bends down over the sprocket; behind it five aprons, with a strap over every joint
    bare(() => {
    k.at(2.46, 0, 0, () => A.prism(k, [[5.0, 2.84], [5.62, 2.76], [6.02, 2.5], [6.26, 2.12], [6.34, 1.8], [6.27, 1.8], [5.94, 2.44], [5.0, 2.77]], { w: 1.5, b: 0 }))
    const zs = [5.04, 3.05, .93, -1.18, -3.3, -5.5].map((z, i) => z - long * i / 5), top = z => 2.97 - (5.04 - z) * .055, mid = z => top(z) - .4
    for (let i = 0; i < 5; i++) {
      const a = zs[i] - .02, b = zs[i + 1] + .02, low = 1.69
      sheet(k, [[lean(top(a)) - .02, top(a), a], [3.2, mid(a), a], [3.2, mid(b), b], [lean(top(b)) - .02, top(b), b]], .05)
      k.at(3.17, 0, 0, () => A.prism(k, i ? [[a, mid(a)], [a, low], [b, low], [b, mid(b)]] : [[a, mid(a)], [a, 2.12], [3.8, low], [b, low], [b, mid(b)]], { w: .05, b: .015 }))
      if (i) k.at(3.21, (mid(a) + low) / 2, a + .02, () => A.brick(k, .05, mid(a) - low, .1))
    }
    })
    k.at(0, 0, -long, () => sheet(k, [[1.74, 2.34, -5.3], [3.14, 2.34, -5.3], [3.14, 1.62, -6.0], [1.74, 1.62, -6.0]], .05))
    // towing eyes
    k.at(1.72, 0, 0, () => { A.prism(k, [[5.3, 2.5], [5.9, 2.34], [6.36, 1.86], [6.24, 1.5], [5.7, 1.36]], { w: .13, b: .025 }); A.on(k, [0, 1.76, 6.26], [0, 0, 1], () => A.shackle(k, { w: .32, l: .5, r: .06 })) })
    k.at(lean(3.3) - .02, 0, -long, () => { A.prism(k, [[-5.6, 3.38], [-6.1, 3.4], [-6.5, 3.26], [-6.5, 2.98], [-6.0, 2.7]], { w: .14, b: .025 }); A.on(k, [0, 3.1, -6.4], [0, 0, -1], () => A.shackle(k, { w: .32, l: .5, r: .06 })) })
  })
  return on
}
/** What lies on it. long: as in hull2. box: without what a fixed box leaves no room for. */
export function deck2(k, { long = 0, box = false }) {
  const G = [0, .785, .62], glacis = (x, z, fn) => A.on(k, [x, 3.42 - (z - 4.2) * .79, z], G, fn)
  // the machine gun on the right, the lamp in the middle, the hatches of driver and radio man in their plate
  gunSwell(k, [-1.06, 3.42 - .47 * .79, 4.67], G, { r: .47, out: .04 }); k.at(0, 3.02, 4.74, () => A.lamp(k, .18, { foot: .2 }))
  k.at(0, 3.42, 3.18, () => { k.plate(A.oblong(3.3, 1.5, .2), .05, { b: .02 }); k.mirror(s => { k.at(1.0, .05, .1, () => { k.plate(s > 0 ? HATCH : HATCH, .09, { b: .03 }); k.at(.4, .09, .3, () => A.mushroom(k, .13, .1)); k.at(.05, .09, -.1, () => A.handle(k)) }); if (s > 0) k.at(.86, .02, .96, () => A.periscope(k, { s: 1.1 })) }) })
  k.at(-.86, 3.42, 4.02, () => A.periscope(k, { s: 1 }), [0, .4, 0])
  k.mirror(() => {
    // the engine deck: gratings before and behind a round one over the fans
    k.at(0, 0, -long, () => {
    k.at(1.6, 3.42, -3.06, () => A.louvre(k, 1.3, .92, { n: 5, cross: 2 })); k.at(1.6, 3.42, -4.18, () => A.fanGrille(k, .54, { spokes: 10 })); k.at(1.6, 3.42, -5.44, () => A.louvre(k, 1.3, .78, { kind: 'cast', n: 4, cross: 3 }))
    k.at(.56, 3.46, -5.46, () => A.roundHatch(k, .32, { grip: false, hinge: null })) })
    if (box) return
    // a cable in a long loop on the side, rods and tools between its two runs
    const P = (z, y) => [lean(y) + .06, y, z]; A.cable(k, [P(1.64, 3.13), P(.6, 2.92), P(-1.4, 2.8), P(-4.2, 2.66), P(-5.3, 2.7), P(-5.66, 2.96), P(-5.3, 3.2), P(-3.6, 3.28), P(-1.6, 3.16), P(.5, 3.2)], { r: .05, step: 2 })
    A.on(k, P(-1.5, 2.98), [.905, .425, 0], () => A.tool(k, 'rods'), [0, 0, 1])
    A.on(k, P(3.1, 3.16), [.905, .425, 0], () => A.tool(k, 'shovel', 1.05), [0, 0, 1])
  })
  if (!box) { k.at(2.02, 3.42, 1.9, () => A.tool(k, 'sledge')); k.at(-2.02, 3.42, 1.9, () => A.tool(k, 'axe')); k.at(-2.04, 3.42, -.6, () => A.tool(k, 'bar')) }
  k.at(0, 0, -long, () => {
  k.at(0, 3.42, -4.95, () => { k.plate(rect(1.9, 2.0, .06), .04, { b: .015 }); k.at(0, .04, .66, () => A.roundHatch(k, .38, { grip: false, hinge: null })); k.at(0, .04, -.14, () => k.lathe([[.3, 0], [.3, .05], [0, .06]], { n: 14 })) })
  // the back plate leans: two exhausts out of cast hoods, the starter, the jack, spare shoes
  const R = [0, -.49, -.87], back = (x, y, fn, up) => A.on(k, [x, y, -6.05 + (3.42 - y) * .566], R, fn, up)
  const U = (w, d) => [[-w, -.02], [-w, d * .55], [-w * .55, d], [w * .55, d], [w, d * .55], [w, -.02]]
  k.mirror(() => {
    // a cast pocket bolted to the plate, and the pipe that stands in it
    A.on(k, [.65, 2.1, -5.3], [0, .87, -.49], () => { k.loft([{ y: -.46, p: U(.2, .12) }, { y: -.3, p: U(.33, .3) }, { y: 0, p: U(.38, .4) }, { y: .36, p: U(.38, .44) }], { hi: [3] }); k.at(0, .36, 0, () => k.plate(U(.31, .37), .012, { m: 'ink', b: 0 })) }, R)
    back(.65, 2.1, () => k.mirror(() => k.at(.44, 0, .02, () => { k.box(.14, .07, .74, { foot: true, b: .02 }); k.one(() => { for (const z of [-.26, 0, .26]) k.at(0, .07, z, () => k.lathe([[.045, 0], [0, .04]], { n: 6 })) }) })))
    A.on(k, [.65, 2.32, -5.62], [0, .87, -.49], () => k.lathe([[.2, 0], [.2, .06], [.13, .1], [.12, .2]], { n: 12, m: 'frame' })); k.tube([[.65, 2.34, -5.64], [.65, 2.8, -5.9], [.65, 3.3, -6.18], [.65, 3.54, -6.34], [.65, 3.62, -6.64]], .1, { m: 'frame', n: 9, step: 3 }); back(1.24, 1.42, () => { k.plate(rect(.44, .46, .08), .07, { b: .02 }); k.lathe([[.15, .06], [.15, .14], [0, .16]], { n: 10 }) }) })
  back(0, 1.5, () => { k.lathe([[.42, 0], [.42, .06], [.36, .09], [.12, .09], [.1, .16], [0, .16]], { n: 18, hi: [1] }) }); back(0, 1.18, () => A.tool(k, 'jack', 1.1), [1, 0, 0])
  // two hooks in their clamps on the left, the wooden block of the jack in its frame on the right
  for (const y of [3.06, 2.74]) back(1.62, y, () => { k.tube([[-.27, .1, -.08], [-.3, .1, .02], [-.18, .1, .07], [.18, .1, .07], [.3, .1, .02], [.27, .1, -.08]], .035, { n: 5, m: 'metal' }); k.one(() => { for (const x of [-.14, .14]) k.at(x, .07, .05, () => A.brick(k, .07, .15, .13)) }) })
  back(-1.62, 2.88, () => { k.box(.56, .18, .56, { foot: true, b: .03, m: 'trim' }); k.one(() => { for (const z of [-.27, .27]) k.at(0, .11, z, () => A.brick(k, .64, .2, .05)); k.at(0, .19, 0, () => A.brick(k, .06, .04, .56, { m: 'frame' })) }) })
  if (!box) k.at(-2.1, 3.42, -4.86, () => A.aerial(k, 1.9))
  })
}
const HATCH = [[-.56, .42], [.3, .42], [.5, .22], [.5, -.34], [.38, -.46], [-.3, -.46], [-.56, -.2]]
/** The production turret: a long wedge. Low and high outline, and a roof that falls to the front and to the back. */
const LOW2 = [[0, 2.62], [1.18, 2.62], [2.12, .4], [2.18, -.35], [2.05, -1.25], [1.3, -3.86], [0, -3.86]], TOP2 = [[0, 2.32], [.87, 2.32], [1.6, .43], [1.64, -.4], [1.55, -1.31], [.93, -3.5], [0, -3.5]]
const roof2 = (x, z) => 1.74 - Math.max(0, z - .43) * .2 - Math.max(0, -1.31 - z) * .165, wall2 = (i, y0 = .16) => [[LOW2[i][0], y0, LOW2[i][1]], [LOW2[i + 1][0], y0, LOW2[i + 1][1]], [TOP2[i + 1][0], roof2(...TOP2[i + 1]), TOP2[i + 1][1]], [TOP2[i][0], roof2(...TOP2[i]), TOP2[i][1]]]
function turret2(k) { k.lathe([[1.7, -.02], [1.7, .18]], { n: 26, m: 'frame' }); A.shell(k, [A.slice(LOW2, .16), A.slice(TOP2, roof2)], { b: .06 }) }
function fittings2(k, { army }) {
  k.at(.8, 1.73, -.45, () => A.castCupola(k, { r: .77, h: .42 })); k.at(-1.0, 1.74, -.74, () => A.boxHatch(k, .74, .9), [0, -PI / 2, 0]); k.at(-1.14, 1.74, .22, () => A.mushroom(k, .22, .13)); k.at(-.36, 1.74, .02, () => A.roundHatch(k, .26, { grip: false, hinge: null })); k.at(0, 1.68, -1.68, () => A.mushroom(k, .3, .16)); k.at(-.78, 1.62, 1.08, () => A.periscope(k, { s: 1.15 }))
  k.mirror(() => {
    // spare shoes hang on hooks, before and behind the bend
    for (const [i, u] of [[1, .42], [4, .6]]) for (const v of [.34, .76]) A.onWall(k, wall2(i), u, v, () => { k.one(() => { for (const x of [-.36, .36]) k.at(x, .07, .27, () => A.brick(k, .07, .14, .12)) }); A.spareTrack(k, 2, A.royalLinks[0], 1.15, .24, { bar: false, along: 'z' }) })
    A.onWall(k, wall2(3), .5, .5, () => A.wrapMark(k, army, .34))
    A.on(k, [1.02, 1.5, 1.7], [0, 1, 0], () => A.liftEye(k, .11), [1, 0, 0]); k.at(.98, 1.38, -3.1, () => A.liftEye(k, .11), [0, .3, 0])
  })
  // the big hatch in the back
  A.on(k, [0, .72, -3.68], [0, .27, -.96], () => { k.plate(A.oblong(1.2, .96, .16), .1, { b: .04 }); k.at(0, .1, .05, () => k.lathe([[.16, 0], [.16, .05], [0, .06]], { n: 12 })); k.one(() => { for (const x of [-.42, .42]) k.at(x, .06, -.54, () => A.brick(k, .22, .2, .16)) }) })
}
function gun2(k) {
  // the snout: a cast bell with a ring at its end
  A.snoutMantlet(k)
  A.on(k, [.52, .1, .06], [0, 0, 1], () => k.lathe([[.06, 0], [.06, .05], [0, .05]], { n: 8, m: 'ink' })); A.on(k, [-.52, .1, .06], [0, 0, 1], () => k.lathe([[.06, 0], [.06, .05], [0, .05]], { n: 8, m: 'ink' }))
  let tip; k.moving('recoil', [0, 0, 2], () => { A.barrel(k, [[1.7, .22], [2.8, .215], [2.84, .25], [2.98, .25], [3.0, .215], [3.36, .21], [3.4, .175], [7.94, .135]], { open: false }); tip = A.brake(k, 7.9, .135, { R: .22, l: .9 }) })
  return { mouth: [[0, 0, tip]] }
}
// Tiger II with the production turret: a huge hull of sloped plates, nine overlapping steel wheels, a long wedge of a turret with a flat front, the pig-snout collar, and an L/71 gun that reaches 3 m past the nose.
models['de-tiger-2-henschel'] = { family: 'de-tiger', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.bands({ width: 1.35, gap: 2.45, slant: .55, wave: 1, seed: 3 }), A.bands({ width: 1.05, gap: 2.75, slant: .55, wave: 1, seed: 3, m: 'trim', at: 1.8 })]
  A.royalGear(rig)
  rig.add('body', null, k => { A.prism(k, [[5.0, 2.3], [5.0, .88], [-4.5, .88], [-5.1, 2.3]], { w: 3.38, b: 0 }); A.coat(k, { camo }, () => k.at(0, .07, 0, () => { hull2(k); deck2(k, o) }, [0, 0, 0], [1, .938, 1])) })
  const tur = rig.node(null, [0, 3.28, 0]), g = rig.node(tur, [0, .72, 2.44])
  rig.add('turret', tur, k => A.coat(k, { camo, off: [0, 3.4, .5] }, () => k.at(0, 0, 0, () => { turret2(k); fittings2(k, o) }, [0, 0, 0], [1, .93, 1])))
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [0, 4, 3] }, () => { r = gun2(k) }); return r })
  return { tur }
} }

// ---------------------------------------------------------------- Tiger II, the first turret
/** Its walls: half width at the floor and at the edge of the roof [z, x], the profile of the rolled front plate [z, y], the height of the roof. The drum of the cupola bulges the left wall out. */
const LOW3 = [[2.0, 1.5], [1.2, 1.72], [.4, 1.86], [-.4, 1.92], [-1.3, 1.89], [-2.4, 1.78], [-3.9, 1.55]], TOP3 = [[1.9, .95], [1.2, 1.02], [.4, 1.1], [-.3, 1.14], [-1.0, 1.16], [-1.75, 1.12], [-3.25, .95]], FOOT3 = .2, NOSE3 = [[1.9, 1.39], [2.14, 1.26], [2.3, 1.08], [2.37, .83], [2.3, .58], [2.1, .38], [1.8, .25], [1.5, FOOT3]]
const roof3 = z => 1.74 - Math.max(0, z) * .184 - Math.max(0, -1.7 - z) * .14, along = (L, z) => { const i = Math.max(1, L.findIndex(p => p[0] <= z)), [a, b] = [L[i - 1], L[i]], t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t }
/** The first turret of the Tiger II: bent side walls that lean in, a front plate rolled round a level axis, a roof that falls to both ends. out: the piece of each wall, for signs painted on it. */
export function turretFirst2(k) {
  k.lathe([[1.7, -.02], [1.7, FOOT3 + .02]], { n: 28, m: 'frame' })
  const n = NOSE3.length, out = {}, V = (P, N, way) => { const g = cross(sub(P[1], P[0]), sub(P[2], P[0])), turn = dot(g, way ?? N[0]) < 0; if (turn) { P = [...P].reverse(); N = [...N].reverse() } return P.length > 3 ? k.quad(...P, N) : k.tri(...P, N) }
  const Z = [1.2, .45, -.3, -1.0, -1.75, -2.5, -3.25], flat = (P, v) => V(P, P.map(() => v)), F = NOSE3.map((_, r) => { const a = NOSE3[Math.max(0, r - 1)], b = NOSE3[Math.min(n - 1, r + 1)]; return [0, b[0] - a[0], a[1] - b[1]] })
  const wall = s => {
    const P = (z, y) => { const a = along(LOW3, z), t = (y - FOOT3) / (roof3(z) - FOOT3); return [s * (a + (along(TOP3, z) - a) * t), y, z] }, E = NOSE3.map(([z, y]) => P(z, y)), C = Z.map((z, i) => [[s * along(TOP3, z), roof3(z), z], P(i === Z.length - 1 ? -3.9 : z, FOOT3)])
    const lean = z => { const a = along(LOW3, z - .5) - along(LOW3, z + .5); return [s, .5, a] }
    k.one(() => {
      // the flat front part in large triangles, then one panel after the other to the back
      A.begin(k); const R = [C[0][1], C[0][0], ...E], N = [s, .5, .2], split = (i, j) => { if (j - i < 2) return; const m = i + j >> 1; V([R[i], R[m], R[j]], [N, N, N]); split(i, m); split(m, j) }; split(0, R.length - 1)
      for (let i = 0; i + 1 < C.length; i++) { const a = i ? lean(Z[i]) : N, b = lean(Z[i + 1]); V([C[i][0], C[i + 1][0], C[i + 1][1], C[i][1]], [a, b, b, a]) }
      // the drum under the cupola, where it stands out of the left wall
      if (s > 0) { const T = [-1.19, -.6, 0, .6, 1.19].map(q => { const z = -.5 + Math.sin(q) * .74, x = .86 + Math.cos(q) * .74, a = along(LOW3, z), y = FOOT3 + (a - x) / (a - along(TOP3, z)) * (1.74 - FOOT3); return { u: [x, 1.74, z], d: [x, Math.min(1.74, y), z], v: [Math.cos(q), .1, Math.sin(q)], top: [along(TOP3, z), 1.739, z] } }); for (let i = 0; i + 1 < T.length; i++) { const [a, b] = [T[i], T[i + 1]]; if (i === 0) V([a.u, b.u, b.d], [a.v, b.v, b.v]); else if (i === T.length - 2) V([a.u, b.u, a.d], [a.v, b.v, a.v]); else V([a.u, b.u, b.d, a.d], [a.v, b.v, b.v, a.v]); flat([a.top, b.top, b.u, a.u], [0, 1, 0]) } }
    }); out[s] = k.piece; return { E, C }
  }
  const L = wall(1), R = wall(-1), e = Z.length - 1
  // roof, back and floor
  k.one(() => { A.begin(k); flat([L.E[0], L.C[0][0], R.C[0][0], R.E[0]], [0, 1, .18]); for (let i = 0; i < e; i++) flat([L.C[i][0], L.C[i + 1][0], R.C[i + 1][0], R.C[i][0]], [0, 1, i < 2 ? .18 : i > e - 3 ? -.14 : 0]) }); k.one(() => { A.begin(k); flat([L.C[e][0], R.C[e][0], R.C[e][1], L.C[e][1]], [0, .46, -.89]) })
  k.one(() => { A.begin(k, 'frame'); flat([L.E[n - 1], L.C[0][1], R.C[0][1], R.E[n - 1]], [0, -1, 0]); for (let i = 0; i < e; i++) flat([L.C[i][1], L.C[i + 1][1], R.C[i + 1][1], R.C[i][1]], [0, -1, 0]) })
  // the rolled plate between the ends of the walls, a little behind them, and two bands of camouflage that run down over it
  const band = (m, h, a, b) => { A.begin(k, m); for (let r = 0; r + 1 < n; r++) { const at = (q, r) => { const u = Math.hypot(...F[r]); return [R.E[r][0] * .985 + (L.E[r][0] - R.E[r][0]) * .985 * q(r / (n - 1)), NOSE3[r][1] + F[r][1] / u * h, NOSE3[r][0] - .025 + F[r][2] / u * h] }; V([at(b, r), at(a, r), at(a, r + 1), at(b, r + 1)], [F[r], F[r], F[r + 1], F[r + 1]], [0, 0, 1]) } }
  plain(k, () => k.one(() => { band('main', 0, () => 0, () => 1); band('panel', .006, t => .02 + t * t * .1, t => .2 + Math.sin(t * 3) * .06); band('trim', .006, t => .8 - t * .08, t => .93 - Math.sin(t * 2.6) * .05) }))
  return out
}
/** What sits on it: the cupola over its drum, the loader's lid, the frame round the periscope, fan, eyes, the sight's two holes under a bent strip, the slot of the machine gun, and the hatch that fills most of the back. */
function fittingsFirst2(k) {
  k.at(.84, 1.73, -.5, () => A.castCupola(k, { r: .72, h: .34 })); k.at(-.62, 1.74, -.62, () => A.boxHatch(k, .72, .9), [0, -PI / 2, 0]); k.at(-.1, roof3(-2.3) - .01, -2.3, () => A.mushroom(k, .28, .15)); k.at(.3, roof3(-1.95) - .01, -1.95, () => A.roundHatch(k, .2, { grip: false, hinge: null }))
  k.at(-.52, roof3(1.0), 1.0, () => { A.periscope(k, { s: .95, turning: false }); k.tube([[-.28, 0, -.12], [-.28, .2, -.12], [-.28, .2, .2], [.28, .2, .2], [.28, .2, -.12], [.28, 0, -.12]], .035, { n: 5, m: 'main', step: 1 }); k.mirror(() => k.at(.28, .1, .2, () => A.brick(k, .06, .2, .06))) }, [.18, 0, 0])
  k.mirror(() => k.at(.72, roof3(1.62) - .01, 1.62, () => A.liftEye(k, .12), [0, PI / 2, 0])); k.at(0, roof3(-3.02) - .01, -3.02, () => A.liftEye(k, .12))
  for (const x of [.72, .88]) A.on(k, [x, .8, 2.345], [0, 0, 1], () => { k.plate(A.oblong(.1, .2, .049), .014, { b: 0 }); k.at(0, .015, 0, () => k.plate(A.oblong(.066, .15, .032), .006, { m: 'ink', b: 0 })) }); k.tube([[.6, .95, 2.345], [.72, 1.0, 2.33], [.86, 1.01, 2.325], [1.0, .97, 2.33]], .022, { n: 5, m: 'main', step: 2 })
  A.on(k, [-.68, .76, 2.35], [0, 0, 1], () => { k.plate(A.oblong(.13, .2, .06), .012, { m: 'ink', b: 0 }); k.at(0, 0, 0, () => k.lathe([[.03, 0], [.03, .12], [0, .12]], { n: 7, m: 'frame' })) })
  A.on(k, [0, .84, -3.565], [0, .451, -.892], () => { const P = [[-.66, .6], [.66, .6], [.84, .46], [1.0, -.42], [.92, -.56], [-.92, -.56], [-1.0, -.42], [-.84, .46]]; k.plate(P, .05, { b: .02 }); k.at(0, .045, 0, () => k.plate(P.map(([x, z]) => [x * .93, z * .9]), .03, { b: .015 })); k.one(() => { for (const [x, z] of [[-.5, .34], [.5, .34], [-.6, -.1], [.6, -.1]]) k.at(x, .075, z, () => nut(k, .05)); for (const x of [-.55, .55]) k.at(x, .08, -.56, () => A.brick(k, .3, .12, .14)) }); k.at(0, .075, .1, () => A.handle(k, .3)) })
}
/** The 88 mm L/71 of the first turret: a rounded square that lies on the rolled plate, drawn in to a round neck with a ring at its end, and a barrel in two parts. y = 0 is its axis, z = 0 its trunnions 1.75 before the ring. */
export function gunFirst2(k) {
  const oval = (w, a, b, e, n = 20) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2, c = Math.cos(t), s = Math.sin(t), q = v => Math.sign(v) * Math.abs(v) ** e; return [q(s) * w, q(c) > 0 ? -q(c) * a : -q(c) * b] }), at = (y, w, a, b, e) => ({ y, p: oval(w, a, b, e) })
  const cast = (m, ...R) => k.at(0, 0, 0, () => k.loft(R, { m, soft: true, low: false, top: false }), [PI / 2, 0, 0]), A1 = at(.78, .41, .385, .46, .5), A2 = at(.95, .375, .37, .4, .68), A3 = at(1.2, .335, .34, .345, .9)
  k.one(() => { cast('main', at(.2, .43, .4, .5, .42), at(.69, .43, .4, .5, .42), A1, A2); cast('panel', A2, A3, at(1.45, .31, .31, .31, 1)); k.lathe([[.31, 1.44], [.305, 2.12], [.33, 2.14], [.33, 2.36], [.31, 2.4], [.24, 2.4]], { axis: 'z', n: 20, hi: [1, 3] }) }); k.lathe([[.245, 2.395], [.2, 2.395]], { axis: 'z', n: 16, m: 'ink' })
  let tip; k.moving('recoil', [0, 0, 1.6], () => { A.barrel(k, [[2.2, .22], [3.66, .212], [3.7, .228], [3.84, .228], [3.86, .172], [8.66, .135]], { open: false }); tip = A.brake(k, 8.62, .135, { R: .22, l: .9 }) })
  return { mouth: [[0, 0, tip]] }
}
// Tiger II with the first turret, one of a pair photographed on open ground in France in the summer of 1944: the hull of the other Tiger II under a turret whose front is one smooth rolled plate, with a small square shield that runs out into the neck of the gun, two sight holes, a bulge in the left wall under the cupola, no spare shoes on its sides; ridged paste under soft upright waves of green and brown on yellow.
models['de-tiger-2-porsche'] = { family: 'de-tiger', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.bands({ width: .95, gap: 1.75, slant: .15, wave: 1.25, seed: 11 }), A.bands({ width: .6, gap: 2.1, slant: .15, wave: 1.25, seed: 11, m: 'trim', at: 1.3 })], c = { camo, paste: true }
  A.royalGear(rig)
  rig.add('body', null, k => { A.prism(k, [[5.0, 2.3], [5.0, .88], [-4.5, .88], [-5.1, 2.3]], { w: 3.38, b: 0 }); k.at(0, .07, 0, () => { A.coat(k, c, () => hull2(k, { bare: fn => { const own = Object.getOwnPropertyDescriptor(k, 'tri'); A.coat(k, { camo }, fn); Object.defineProperty(k, 'tri', own) } })); A.coat(k, { camo }, () => deck2(k, o)) }, [0, 0, 0], [1, .938, 1]) })
  const tur = rig.node(null, [0, 3.28, 0]), g = rig.node(tur, [0, .74, 1.75])
  rig.add('turret', tur, k => { let on; A.coat(k, { ...c, off: [0, 3.4, .5] }, () => { on = turretFirst2(k) }); A.coat(k, { camo, off: [0, 3.4, .5] }, () => { fittingsFirst2(k); k.mirror(() => A.onWall(k, [[1.89, FOOT3, -1.3], [1.78, FOOT3, -2.4], [1.06, roof3(-2.4), -2.4], [1.14, 1.74, -1.3]], .5, .52, () => A.wrapMark(k, o.army, .3))) }) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo: [A.bands({ width: .8, gap: 1.9, slant: 0, wave: 0, at: 1.25 }), A.bands({ width: .5, gap: 3.1, slant: 0, wave: 0, m: 'trim', at: 2.5 })], off: [0, 4, 3] }, () => { r = gunFirst2(k) }); return r })
  return { tur }
} }

// ---------------------------------------------------------------- Jagdtiger
/** The fixed box: its four upper corners seen from the side [z, y] and how far its front and back plate are forward at height y. */
const BOX = [[-2.92, 3.42], [-2.68, 5.03], [1.87, 5.03], [2.34, 3.42]], BOXF = y => 2.34 - (y - 3.42) * .292, BOXB = y => -2.92 + (y - 3.42) * .149
/** What sits on the box: the plate with the commander's periscopes in front on the right, the big round hatch of the loaders behind it, the slot of the sight on the left, the two doors in the back, spare links on both sides. */
function fittingsBox(k, { army }) {
  k.at(-.78, 5.03, 1.02, () => { k.lathe([[.56, 0], [.56, .04], [.52, .055], [0, .055]], { n: 24, hi: [1] }); k.one(() => { for (let i = 0; i < 10; i++) k.at(Math.sin(i * .628) * .48, .055, Math.cos(i * .628) * .48, () => k.lathe([[.035, 0], [0, .03]], { n: 5 })) }); k.at(-.02, .05, .16, () => A.periscope(k, { s: 1.15, turning: false })); k.at(.02, .05, -.2, () => A.periscope(k, { s: .9, turning: false }), [0, .3, 0]) })
  k.at(-.66, 5.03, -.32, () => { k.lathe([[.72, 0], [.72, .05], [.67, .065], [.6, .065]], { n: 26, hi: [1] }); k.mirror(() => k.at(.015, .06, 0, () => k.plate(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.sin(a) * .58, Math.cos(a) * .58] }), .06, { b: .02 }))); k.mirror(() => { k.at(.2, .12, .1, () => A.handle(k)); k.at(.62, .07, 0, () => A.brick(k, .18, .1, .34)) }) })
  // the slot in which the head of the sight swings around the middle of the gun: a curved rib before it, its plate with the hole and the head, and two hinged bars behind it
  k.at(0, 5.03, 1.75, () => {
    A.arc(k, [1.02, 1.15], [0, .05], [PI * .67, PI * .95], { axis: 'y', n: 8 }); A.arc(k, [1.2, 1.55], [0, .03], [PI * .6, PI * .8], { axis: 'y', n: 7 })
    k.at(1.06, .03, -.94, () => { k.plate(A.oblong(.32, .18, .08), .012, { b: 0, m: 'ink' }); k.lathe([[.06, 0], [.06, .13], [.09, .15], [.09, .23], [0, .24]], { n: 10, m: 'frame' }) }, [0, -.7, 0])
    for (const [x, z, l, t] of [[.58, -1.42, .62, -.07], [1.18, -1.18, .74, -.64]]) k.at(x, 0, z, () => k.box(l, .06, .09, { foot: true, b: .015 }), [0, t, 0])
  })
  k.at(0, 5.03, -1.12, () => A.mushroom(k, .27, .13)); k.at(1.12, 5.03, 0, () => A.roundHatch(k, .17, { grip: false, hinge: null })); k.at(1.14, 5.03, -.72, () => { k.lathe([[.24, 0], [.23, .04], [0, .045]], { n: 14, hi: [1] }); k.at(0, .04, 0, () => A.periscope(k, { s: 1.05, turning: false }), [0, .2, 0]) })
  k.mirror(() => { for (const z of [1.5, -2.35]) k.at(1.36, 5.03, z, () => A.liftEye(k, .13), [0, PI / 2, 0]) })
  // the back: two thick doors with their hinges outside, a tube along its foot, the aerial on a bracket over the left door, and on the deck behind it the post for a machine gun against aircraft
  const wall = (x, y, fn) => A.on(k, [x, y, BOXB(y)], [0, .147, -.989], fn); k.mirror(() => wall(.5, 4.16, () => { k.plate(A.oblong(.96, 1.22, .08), .1, { b: .03 }); k.at(.47, .06, 0, () => k.one(() => { for (const z of [-.4, .4]) { k.at(.02, .03, z, () => A.brick(k, .34, .1, .2)); k.at(.16, .04, z - .13, () => k.rod(.055, .26, { axis: 'z', n: 8 })) } })); k.at(-.2, .1, -.2, () => A.handle(k), [0, PI / 2, 0]) }))
  wall(0, 4.16, () => A.brick(k, .05, .13, 1.2));
  wall(.97, 4.9, () => { k.plate(A.oblong(.44, .2, .08), .05, { b: .015 }); k.mirror(() => k.at(.15, .05, 0, () => nut(k, .035))) }); k.at(.97, 4.9, BOXB(4.9) - .12, () => k.box(.14, .05, .3, { b: .015 })); k.at(.97, 4.92, BOXB(4.9) - .18, () => A.aerial(k, 1.7))
  k.at(0, 3.42, BOXB(3.42) - .46, () => { k.lathe([[.15, 0], [.15, .05], [.07, .08], [.055, .1], [.055, 1.1], [.035, 1.12], [.035, 1.5], [0, 1.5]], { n: 8, hi: [1] }); k.at(0, 1.04, 0, () => { k.lathe([[.09, -.07], [.09, .07]], { n: 8 }); A.brick(k, .05, .07, .34, { m: 'metal' }); k.at(0, -.05, -.18, () => A.brick(k, .05, .16, .05, { m: 'metal' }), [.6, 0, 0]) }) })
  k.at(-1.86, 3.6, BOXB(3.6) - .1, () => k.rod(.055, 3.72, { axis: 'x', n: 8 }))
  // the sides lean like the hull: hooks in two rows and on them spare shoes; the cross over the number between them
  const side = (s, z, y, fn, up) => A.on(k, [s * lean(y), y, z], [s * .905, .425, 0], fn, up)
  for (const s of [1, -1]) {
    for (const z of [1.28, -1.86]) for (const y of [4.46, 3.78]) side(s, z, y, () => { k.one(() => { for (const x of [-.36, .36]) k.at(x, .07, .27, () => A.brick(k, .07, .14, .12)) }); A.spareTrack(k, 2, A.royalLinks[0], 1.15, .25, { bar: false, along: 'z' }) })
    side(s, -.28, 4.68, () => A.wrapMark(k, army, .2))
    k.one(() => { for (const [z, y] of [[2.9, 3.1], [1.6, 3.1], [.1, 3.14], [-1.3, 3.12], [-3.4, 3.1], [-4.8, 3.06], [.45, 3.5], [-.95, 3.5]]) side(s, z, y, () => A.brick(k, .1, .09, .13, { foot: true })) })
  }
  side(1, -3.7, 3.02, () => A.tool(k, 'bar'), [0, 0, 1]); side(1, -1.1, 3.02, () => A.tool(k, 'rods', .9), [0, 0, 1]); side(-1, -2.9, 3.02, () => A.tool(k, 'rods', .9), [0, 0, 1]); k.at(1.98, 3.42, 3.2, () => A.tool(k, 'sledge', .9))
  // the frame that holds the gun on the march, folded back on the front plate: two long legs on wide feet with a bar between them, a fork at its head, and the clamp for the barrel lying around the lamp
  const G = [0, .785, .62], glacis = (x, z, up) => [x, 3.42 - (z - 4.2) * .79 + G[1] * up, z + G[2] * up]
  k.mirror(() => {
    for (const d of [-.07, .07]) A.on(k, glacis(1.0 + d, 5.56, 0), G, () => A.brick(k, .05, .24, .22, { foot: true }))
    k.tube([glacis(1.0, 5.54, .15), glacis(.19, 4.56, .2)], .055, { n: 7 }); A.on(k, glacis(.19, 4.46, .2), G, () => A.brick(k, .06, .16, .52))
  })
  k.tube([glacis(-1.0, 5.52, .15), glacis(1.0, 5.52, .15)], .045, { n: 6 }); for (const z of [4.34, 4.6]) k.tube([glacis(-.28, z, .2), glacis(.28, z, .2)], .035, { n: 6, m: 'metal' })
  A.on(k, glacis(0, 4.86, .14), G, () => A.arc(k, [.27, .35], [0, .14], [-PI * .8, PI * .95], { axis: 'y', n: 14 }))
}
/** The 128 mm L/55: a bell-shaped collar, cut off flat behind, with a second, narrower part in front, and a plain barrel without a brake. y = 0 is its axis, z = 0 the front plate of the box. */
function gun128(k) {
  k.lathe([[.62, .02], [.76, .1], [.8, .2], [.77, .34], [.7, .66], [.62, .94], [.57, 1.1]], { axis: 'z', n: 26, soft: true }); k.lathe([[.57, 1.08], [.59, 1.1], [.59, 1.2], [.54, 1.23], [.47, 1.86], [.49, 1.88], [.49, 2.1], [.46, 2.14], [.25, 2.14]], { axis: 'z', n: 24, hi: [1, 5, 6] }); k.lathe([[.3, 2.145], [.2, 2.145]], { axis: 'z', n: 18, m: 'ink' })
  // the lug with two holes to lift it by
  k.at(0, 0, 0, () => { A.prism(k, [[1.02, .5], [1.0, .76], [1.12, .84], [1.42, .72], [1.52, .62], [1.5, .46]], { w: .1, b: .015 }); k.mirror(() => { for (const [z, y] of [[1.12, .72], [1.4, .63]]) k.at(.054, y, z, () => k.lathe([[.045, 0], [0, .002]], { axis: 'x', n: 8, m: 'ink' })) }) })
  let tip = 9.05; k.moving('recoil', [0, 0, 1.6], () => A.barrel(k, [[1.9, .24], [2.7, .235], [5.4, .205], [tip - .3, .178], [tip - .28, .185], [tip, .185]], { bore: .11, n: 16 }))
  return { mouth: [[0, 0, tip]] }
}
// Jagdtiger, number 331 of the third company of heavy tank hunter battalion 653 (March 1945), with the Henschel running gear of all but the first few: a Tiger II hull 26 cm longer on nine overlapping steel wheels a side, a tall box whose sides are one plate with the hull sides, an almost upright front plate, and a plain 128 mm barrel out of a big bell-shaped collar.
models['de-jagdtiger'] = { family: 'de-tiger', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army, long: .44, box: BOX }, camo = [A.patches({ size: 1.9, cover: .4, seed: 5, long: 1, m: 'trim' }), A.patches({ size: 1.8, cover: .34, seed: 23, long: 1, m: 'panel' })]
  A.royalGear(rig, { near: [3.86, 1.985, .11, -1.765, -3.64], far: [2.92, 1.05, -.83, -2.7], idler: -5.16 })
  rig.add('body', null, k => {
    A.prism(k, [[5.0, 2.3], [5.0, .88], [-4.9, .88], [-5.5, 2.3]], { w: 3.38, b: 0 })
    k.at(0, .07, 0, () => {
      let on; A.coat(k, { camo }, () => { on = hull2(k, o) }); A.coat(k, { camo }, () => { deck2(k, o); fittingsBox(k, o) })
      for (const s of [1, -1]) A.on(k, [s * lean(4.14), 4.14, -.28], [s * .905, .425, 0], () => tankNumber(k, '331', .56, { m: 'ink', edge: null, on }))
      // the opening in the front plate behind the collar
      A.coat(k, { camo }, () => A.on(k, [0, 4.2, BOXF(4.2)], [0, .28, .96], () => k.lathe([[1.0, 0], [.95, .05], [.9, .12], [.84, .12], [.8, .02]], { n: 28, hi: [2] })))
    }, [0, 0, 0], [1, .938, 1])
  })
  rig.main = rig.add('main', rig.node(null, [0, 4.01, 2.12]), k => { let r; A.coat(k, { camo, off: [0, 4, 3] }, () => { r = gun128(k) }); return r })
} }
