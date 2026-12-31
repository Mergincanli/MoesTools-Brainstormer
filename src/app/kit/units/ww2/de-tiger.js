// The Tiger family, from plans and museum pieces: Tiger I early and late, Tiger II. z = 0 is the middle of the turret ring.
import { oval, rect } from '../../shape.js'
import { sheet } from '../../forms.js'
import * as A from './armour.js'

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
const nut = (k, r = .045) => k.lathe([[r, 0], [r, r * .7], [0, r * 1.1]], { n: 6 })
/** The hull of a Tiger I, front and flaps and all: also under the Bergetiger. late: without the four plates along each side. */
export function hull1(k, { late }) {
  // the tub between the tracks, and the box above them
  A.prism(k, [[3.8, NOSE(3.8)], [5.32, NOSE(5.32)], [4.93, 1.1], [4.45, .76], [3.8, .76]], { w: 3.26 })
  A.prism(k, [[-4.3, 2.5], [-4.3, .76], [BACK(1.02), 1.02], [BACK(2.5), 2.5]], { w: 3.3, b: 0 })
  A.prism(k, [[3.76, 3.07], [3.86, 2.36], [3.86, 2.15], [BACK(1.88), 1.88], [BACK(3.07), 3.07]], { w: 5.36, b: .06 })
  // the driver's plate, a hand higher than the roof, with its upper corners cut
  A.on(k, [0, 2.22, FACE(2.22) - .17], FN, () => k.plate([[-2.68, -.08], [2.68, -.08], [2.68, .83], [1.98, .91], [-1.98, .91], [-2.68, .83]], .17, { b: .045 }))
  k.mirror(() => {
    // the flaps over the front of the tracks: the outer strip folds in on a hinge
    const F = (x0, x1) => sheet(k, [[x0, NOSE(3.96), 3.96], [x1, NOSE(3.96), 3.96], [x1, NOSE(5.34), 5.34], [x0, NOSE(5.34), 5.34]], .05); F(1.6, 2.65); F(2.67, 3.04)
    k.one(() => { for (const z of [4.35, 4.95]) A.on(k, [2.66, NOSE(z), z], [0, .985, .17], () => A.brick(k, .09, .06, .2, { foot: true })); A.on(k, [2.72, NOSE(4.65), 4.65], [0, .985, .17], () => A.brick(k, .34, .06, .05, { foot: true })) })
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
/** The exhaust of a late one: a bare can in a cast, bolted cup, and a pipe that bends to the back. y = 0 is the foot of the cup. */
function lateExhaust(k) {
  k.lathe([[.22, .3], [.22, 1.46], [.19, 1.5], [0, 1.5]], { n: 14, m: 'frame', hi: [1] }); k.tube([[0, 1.46, 0], [0, 1.64, -.02], [.02, 1.78, -.12], [.05, 1.84, -.34]], .1, { n: 8, m: 'frame', step: 3 }); k.at(.05, 1.84, -.34, () => k.lathe([[.085, -.012], [0, -.01]].reverse(), { axis: 'z', m: 'ink', n: 8 }), [0, PI, 0])
  k.lathe([[.2, 0], [.3, .12], [.32, .74], [.29, .84], [.23, .86]], { n: 14, hi: [2] }); k.mirror(() => { k.at(.38, .42, .16, () => k.box(.2, .8, .1, { b: .025 })); k.one(() => { for (const y of [.14, .42, .7]) A.on(k, [.4, y, .11], [0, 0, -1], () => nut(k, .055)) }) })
}
/** What lies on it. mid: as in the winter of 1943-44: one lamp in the middle and no air filters, as on the late one, but the straight exhausts with their whole shields, and with nose: spare links across the front. */
export function deck1(k, { late, mid = false, nose = mid, jack = true, army }) {
  // the driver's visor on the left: a slab that slides between two blocks over a sill; the machine gun on the right
  face(k, .9, 2.61, () => { k.mirror(() => k.at(.42, 0, 0, () => k.plate(rect(.24, .5, .04), .16, { b: .035 }))); k.at(0, 0, .02, () => k.box(.6, .04, .4, { m: 'ink', b: 0, foot: true })); k.at(0, .02, .13, () => k.plate(rect(.62, .2, .03), .17, { b: .04 })); k.at(0, 0, -.2, () => k.plate(rect(1.02, .15, .03), .24, { b: .04 })) })
  face(k, -.95, 2.69, () => A.ballMount(k, { r: .32, hood: true, lean: .14 }))
  if (late || mid) k.at(0, 3.08, 3.9, () => { A.brick(k, .24, .14, .16); k.at(0, .02, 0, () => A.lamp(k, .17)) }); else k.mirror(() => k.at(2.5, NOSE(4.18) - .02, 4.18, () => A.lamp(k, .18, { foot: .24 })))
  // the roof: two round hatches with periscopes, a fan between them, the plate over the engine with its lid, four gratings
  k.at(0, 3.07, 3.38, () => A.mushroom(k, .28, .15))
  k.mirror(() => {
    k.at(1.5, 3.07, 2.94, () => { A.roundHatch(k, .47, { hinge: PI / 2 }); k.at(-.08, .1, .12, () => A.periscope(k, { s: .9, turning: false }), [0, -.5, 0]) }); k.at(1.44, 3.07, 3.52, () => k.tube([[-.16, 0, 0], [-.14, .16, 0], [.14, .16, 0], [.16, 0, 0]], .035, { n: 5, step: 1, m: 'main' }))
    k.at(1.76, 3.07, -2.38, () => { A.louvre(k, 1.64, 1.28, { n: 8, cross: 3 }); k.at(0, .05, .36, () => A.roundHatch(k, .15, { grip: false, hinge: null })) }); k.at(1.76, 3.07, -4.18, () => A.louvre(k, 1.64, .74, { kind: 'cast', n: 4, cross: 4 })); k.at(1.72, 3.07, -3.33, () => { k.plate(rect(.36, .58, .04), .03, { b: .012 }); k.at(0, .02, 0, () => A.roundHatch(k, .15, { grip: false, hinge: null, rimmed: false })) })
  })
  k.at(0, 3.07, -3.55, () => { k.plate(rect(1.74, 2.06, .06), .05, { b: .02 }); k.at(0, .05, .37, () => { k.lathe([[.44, 0], [.44, .07], [.38, .13], [0, .15]], { n: 20, hi: [1] }); if (late || mid) k.at(.3, .1, .28, () => A.brick(k, .2, .12, .3), [0, .8, 0]) }); k.at(.34, .05, -.68, () => A.mushroom(k, .28, .2)); k.at(-.31, .05, -.8, () => A.roundHatch(k, .15, { grip: false, hinge: null })) })
  // tools and cables along both edges
  k.mirror(() => k.at(2.46, 3.07, .9, () => A.cable(k, [[0, .07, 2.3], [.04, .07, 1.2], [0, .07, 0], [.03, .07, -1.6], [.0, .08, -2.6]])))
  k.at(2.16, 3.07, 1.5, () => A.tool(k, 'rods')); k.at(-2.14, 3.07, 1.85, () => A.tool(k, 'sledge')); k.at(-2.14, 3.07, .2, () => A.tool(k, 'axe')); k.at(2.14, 3.07, -.9, () => A.tool(k, 'cutter')); k.at(-2.14, 3.07, -1.0, () => A.tool(k, 'extinguisher')); k.at(-.66, 3.07, 3.36, () => A.tool(k, 'block', .8))
  A.on(k, [-.05, NOSE(4.5), 4.5], [0, .985, .17], () => { A.tool(k, 'shovel', 1.05); k.at(.35, 0, -1.02, () => A.handle(k, .5), [0, PI / 2, 0]) }, [1, 0, 0])
  // the thin cable for changing tracks, looped along the left side in its clips; over the ridged paste only the clips
  k.at(2.69, 0, 0, () => { const c = p => late || mid || k.tube(p.map(([z, y]) => [.035, y, z]), .024, { n: 4, m: 'frame', step: 2 }); c([[3.3, 2.88], [3.42, 2.8], [3.3, 2.73], [2.5, 2.77], [.9, 2.86], [-1.6, 2.84], [-4.1, 2.86]]); c([[3.3, 2.88], [2.6, 2.92], [.9, 2.92], [-1.6, 2.93], [-4.1, 2.94]]); c([[.6, 2.72], [.75, 2.66], [.6, 2.6], [-1.6, 2.6], [-4.0, 2.56]]); k.one(() => { for (const [z, y, h] of [[2.7, 2.84, .24], [1.3, 2.88, .16], [-1.1, 2.88, .2], [-2.6, 2.89, .2], [-3.9, 2.9, .2], [-2.0, 2.6, .1], [-3.8, 2.57, .1]]) k.at(.03, y, z, () => A.brick(k, .07, h, .07)) }) })
  // the back: two upright exhausts with their shields, the lid of the starter between them, the round cover and the coupling below
  const lean = (x, y, out, fn) => k.at(x, y, BACK(y) - out, fn, [-.125, 0, 0])
  k.mirror(() => (late ? lean(.66, 1.52, .3, () => lateExhaust(k)) : lean(.635, 1.46, .22, () => A.exhaust(k, { r: .225, h: 1.76, shield: 'full' }))))
  rear(k, 0, 2.66, () => { k.plate([[0, .38], [.2, .12], [.2, -.12], [0, -.38], [-.2, -.12], [-.2, .12]], .07, { b: .03 }); k.at(0, .07, 0, () => k.lathe([[.07, 0], [0, .01]], { n: 8, m: 'ink' })); for (const z of [.25, -.25]) k.at(0, .07, z, () => nut(k, .05)) })
  rear(k, 0, 1.4, () => k.lathe([[.21, 0], [.21, .05], [.17, .08], [0, .09]], { n: 14, hi: [1] })); rear(k, 0, 1.06, () => { k.box(.2, .16, .16, { foot: true, b: .03 }); k.at(-.12, .1, 0, () => k.rod(.035, .24, { axis: 'x', n: 6, m: 'metal' })) })
  k.mirror(() => rear(k, 1.3, 1.36, () => { k.plate([[0, .26], [.15, .1], [.15, -.1], [0, -.26], [-.15, -.1], [-.15, .1]], .05, { b: .02 }); k.lathe([[.13, .04], [.12, .14], [.05, .19], [0, .19]], { n: 10 }) }))
  if (jack) rear(k, -1.85, 2.24, () => A.tool(k, 'jack', .9), [1, 0, 0]); rear(k, 2.25, 2.18, () => k.at(0, .03, .16, () => { k.box(.74, .4, .34, { b: .03, foot: true }); k.one(() => { for (const x of [-.18, .18]) k.at(x, .41, 0, () => A.brick(k, .06, .03, .36, { m: 'frame' })) }) }))
  if (!late && !mid) feifel(k)
  k.mirror(s => A.on(k, [s > 0 ? 2.74 : 2.68, s > 0 && !late ? 2.83 : 2.8, late || mid ? .4 : -.05], [1, 0, 0], () => A.wrapMark(k, army, .24)))
  k.at(-2.36, 3.07, -1.5, () => A.aerial(k, 1.9))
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
export function gun1(k, { late }) {
  let tip; k.moving('recoil', [0, 0, 1], () => {
    A.barrel(k, [[.6, .29], [1.88, .28], [1.9, .22], [3.26, .205], [3.32, .165], [late ? 6.12 : 5.98, .135]], { open: false })
    tip = late ? A.brake(k, 6.1, .135, { R: .2, l: .72 }) : A.brake(k, 5.96, .135, { R: .26, l: .92 })
  })
  return { mouth: [[0, 0, tip]] }
}
const tiger1 = (late, mid = false) => (rig, u) => {
  const o = { late, mid, mg: mid, nose: mid || u.army === 'dak', army: u.army }, camo = mid ? camo43(21, 1.8, .3) : late ? camo43(3) : u.army === 'dak' ? [A.patches({ size: 3, cover: .42, seed: 4, m: 'panel' })] : [], c = { camo, paste: late || mid }
  A.tigerGear(rig, { steel: late })
  rig.add('body', null, k => { A.prism(k, [[4.2, 2.3], [4.2, .76], [-4.2, .76], [-4.5, 1.1], [-4.5, 2.3]], { w: 3.24, b: 0 }); A.coat(k, c, () => hull1(k, o)); A.coat(k, { camo }, () => deck1(k, o)) })
  const tur = rig.node(null, [0, 3.07, 0]), g = rig.node(tur, [0, .6, 2.1])
  rig.add('turret', tur, k => { A.coat(k, { ...c, off: [3, 0, 9] }, () => turret1(k, o)); A.coat(k, { camo, off: [3, 0, 9] }, () => fittings1(k, o)) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { ...c, off: [5, 1, 2] }, () => A.slabMantlet(k, { two: !late })); A.coat(k, { camo, off: [5, 1, 2] }, () => { r = gun1(k, o) }); return r })
  return { tur }
}
// Tiger I, early: upright box hull, broad rubber-tyred dish wheels, horseshoe turret with the tall drum cupola, smoke tubes, two lamps, big muzzle brake, air filters at the back.
models['de-tiger-1-early'] = { family: 'de-tiger', real: true, paint: { ...STEEL, main: '#69727a', panel: '#59626a', trim: '#8a6a48' }, paints: { dak: { main: '#bf9d60', panel: '#8d8a62', trim: '#8a6a48' } }, build: tiger1(false) }
// Tiger I, late: the same box and turret, but all-steel wheels, the low cast cupola, one lamp in the middle, a slim muzzle brake, spare links on the turret and ridged paste under three colours.
models['de-tiger-1-late'] = { family: 'de-tiger', real: true, paint: YELLOW, build: tiger1(true) }

// Tiger I, mid (winter of 1943-44): ridged paste and the low cast cupola with its machine gun, but still rubber-tyred dish wheels, plates along the sides, the big muzzle brake and two sight holes; one lamp in the middle, spare links across the nose.
models['de-tiger-1-mid'] = { family: 'de-tiger', real: true, paint: YELLOW, build: tiger1(false, true) }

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

// ---------------------------------------------------------------- Tiger II
/** How far the leaning side plate is from the middle at height y. */
const lean = y => 2.34 + (3.42 - y) * .47
/** The hull that Tiger II and Jagdtiger share: sloped plates all round. */
function hull2(k) {
  A.prism(k, [[5.1, 2.71], [6.12, 1.92], [5.3, .88], [4.9, .88], [4.9, 2.71]], { w: 3.44 })
  A.prism(k, [[-4.4, 2.1], [-4.4, .88], [-4.62, .88], [-5.3, 2.1]], { w: 3.44, b: 0 })
  A.prism(k, [[4.2, 3.42, 2.34], [5.1, 2.71, lean(2.71)], [5.1, 2.25, lean(2.25)], [-5.36, 2.2, lean(2.2)], [-6.05, 3.42, 2.34]], { b: .06 })
  k.mirror(() => {
    // the fender bends down over the sprocket; behind it five aprons, with a strap over every joint
    k.at(2.46, 0, 0, () => A.prism(k, [[5.0, 2.84], [5.62, 2.76], [6.02, 2.5], [6.26, 2.12], [6.34, 1.8], [6.27, 1.8], [5.94, 2.44], [5.0, 2.77]], { w: 1.5, b: 0 }))
    const zs = [5.04, 3.05, .93, -1.18, -3.3, -5.5], top = z => 2.97 - (5.04 - z) * .055, mid = z => top(z) - .4
    for (let i = 0; i < 5; i++) {
      const a = zs[i] - .02, b = zs[i + 1] + .02, low = 1.69
      sheet(k, [[lean(top(a)) - .02, top(a), a], [3.2, mid(a), a], [3.2, mid(b), b], [lean(top(b)) - .02, top(b), b]], .05)
      k.at(3.17, 0, 0, () => A.prism(k, i ? [[a, mid(a)], [a, low], [b, low], [b, mid(b)]] : [[a, mid(a)], [a, 2.12], [3.8, low], [b, low], [b, mid(b)]], { w: .05, b: .015 }))
      if (i) k.at(3.21, (mid(a) + low) / 2, a + .02, () => A.brick(k, .05, mid(a) - low, .1))
    }
    sheet(k, [[1.74, 2.34, -5.3], [3.14, 2.34, -5.3], [3.14, 1.62, -6.0], [1.74, 1.62, -6.0]], .05)
    // towing eyes
    k.at(1.72, 0, 0, () => { A.prism(k, [[5.3, 2.5], [5.9, 2.34], [6.36, 1.86], [6.24, 1.5], [5.7, 1.36]], { w: .13, b: .025 }); A.on(k, [0, 1.76, 6.26], [0, 0, 1], () => A.shackle(k, { w: .32, l: .5, r: .06 })) })
    k.at(lean(3.3) - .02, 0, 0, () => { A.prism(k, [[-5.6, 3.38], [-6.1, 3.4], [-6.5, 3.26], [-6.5, 2.98], [-6.0, 2.7]], { w: .14, b: .025 }); A.on(k, [0, 3.1, -6.4], [0, 0, -1], () => A.shackle(k, { w: .32, l: .5, r: .06 })) })
  })
}
function deck2(k, { army }) {
  const G = [0, .785, .62], glacis = (x, z, fn) => A.on(k, [x, 3.42 - (z - 4.2) * .79, z], G, fn)
  // the machine gun on the right, the lamp in the middle, the hatches of driver and radio man in their plate
  glacis(-1.17, 4.82, () => A.ballMount(k, { r: .4, hood: true, gun: .6, lean: .87 })); k.at(0, 3.02, 4.74, () => A.lamp(k, .18, { foot: .2 }))
  k.at(0, 3.42, 3.18, () => { k.plate(A.oblong(3.3, 1.5, .2), .05, { b: .02 }); k.mirror(s => { k.at(1.0, .05, .1, () => { k.plate(s > 0 ? HATCH : HATCH, .09, { b: .03 }); k.at(.4, .09, .3, () => A.mushroom(k, .13, .1)); k.at(.05, .09, -.1, () => A.handle(k)) }); if (s > 0) k.at(.86, .02, .96, () => A.periscope(k, { s: 1.1 })) }) })
  k.at(-.86, 3.42, 4.02, () => A.periscope(k, { s: 1 }), [0, .4, 0])
  k.mirror(() => {
    // the engine deck: gratings before and behind a round one over the fans
    k.at(1.6, 3.42, -3.06, () => A.louvre(k, 1.3, .92, { n: 5, cross: 2 })); k.at(1.6, 3.42, -4.18, () => A.fanGrille(k, .54, { spokes: 10 })); k.at(1.6, 3.42, -5.44, () => A.louvre(k, 1.3, .78, { kind: 'cast', n: 4, cross: 3 }))
    k.at(.56, 3.46, -5.46, () => A.roundHatch(k, .32, { grip: false, hinge: null }))
    // a cable in a long loop on the side, rods and tools between its two runs
    const P = (z, y) => [lean(y) + .06, y, z]; A.cable(k, [P(1.64, 3.13), P(.6, 2.92), P(-1.4, 2.8), P(-4.2, 2.66), P(-5.3, 2.7), P(-5.66, 2.96), P(-5.3, 3.2), P(-3.6, 3.28), P(-1.6, 3.16), P(.5, 3.2)], { r: .05, step: 2 })
    A.on(k, P(-1.5, 2.98), [.905, .425, 0], () => A.tool(k, 'rods'), [0, 0, 1])
    A.on(k, P(3.1, 3.16), [.905, .425, 0], () => A.tool(k, 'shovel', 1.05), [0, 0, 1])
  })
  k.at(2.02, 3.42, 1.9, () => A.tool(k, 'sledge')); k.at(-2.02, 3.42, 1.9, () => A.tool(k, 'axe')); k.at(-2.04, 3.42, -.6, () => A.tool(k, 'bar'))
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
  k.at(-2.1, 3.42, -4.86, () => A.aerial(k, 1.9))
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
