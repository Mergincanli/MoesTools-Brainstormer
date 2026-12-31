// The Tiger family, from plans and museum pieces: Tiger I early and late, Tiger II. z = 0 is the middle of the turret ring.
import { oval, rect } from '../../shape.js'
import { sheet } from '../../forms.js'
import * as A from './armour.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, as sprayed from 1943 on. */
const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
const camo43 = (seed, size = 2.1) => [A.patches({ size, cover: .4, seed, m: 'panel' }), A.patches({ size: size * .9, cover: .3, seed: seed + 5, m: 'trim' })]

// ---------------------------------------------------------------- Tiger I
/** The hull of a Tiger I with its deck. late: ridged paste, one lamp in the middle, no air filters. */
function hull1(k, { late, army }) {
  // the tub between the tracks, and the box above them
  A.prism(k, [[3.9, 2.45], [5.34, 2.1], [5.12, 1.38], [4.3, .76], [3.9, .76]], { w: 3.3 })
  A.prism(k, [[-4.4, 2.4], [-4.4, .8], [-4.62, 1.2], [-4.62, 2.4]], { w: 3.3, b: 0 })
  A.prism(k, [[3.71, 3.07], [3.98, 2.36], [3.98, 2.14], [-4.62, 1.9], [-4.62, 3.07]], { w: 5.36, b: .06 })
  // the flaps over the front of the tracks, and the four plates along each side
  k.mirror(s => {
    sheet(k, [[1.62, 2.44, 3.94], [2.98, 2.44, 3.94], [2.98, 2.09, 5.36], [1.62, 2.09, 5.36]], .05); k.one(() => { for (const x of [2.0, 2.6]) k.at(x, 2.36, 4.35, () => k.box(.05, .05, .8, { b: .015 }), [.24, 0, 0]) })
    if (!late) for (let i = 0; i < 4; i++) { const z = q => 3.88 - q * 2.12, y = q => 2.55 - q * .095, a = i + .012, b = i + .988; sheet(k, [[2.66, y(a), z(a)], [3.1, y(a) - .3, z(a)], [3.1, y(b) - .3, z(b)], [2.66, y(b), z(b)]], .05); k.one(() => { for (const q of [.12, .5, .88]) A.on(k, [2.7, y(i + q) - .015, z(i + q)], [.55, .83, 0], () => k.lathe([[.06, 0], [0, .06]], { n: 4 })) }) }
    // the flap over the back of the tracks
    sheet(k, [[1.86, 2.2, -4.6], [2.98, 2.2, -4.6], [2.98, 1.55, -5.1], [1.86, 1.55, -5.1]], .05)
  })
  k.mirror(() => { k.at(1.6, 0, 0, () => A.prism(k, [[4.7, 2.02], [5.4, 2.0], [5.5, 1.62], [5.3, 1.2], [4.8, 1.3]], { w: .13, b: .025 })); k.at(1.6, 1.68, 5.42, () => A.on(k, [0, 0, 0], [0, 0, 1], () => A.shackle(k, { w: .3, l: .5 }))); k.at(1.6, 0, 0, () => A.prism(k, [[-4.5, 1.9], [-4.86, 1.8], [-4.86, 1.4], [-4.5, 1.2]], { w: .13, b: .025 })); A.on(k, [1.6, 1.62, -4.84], [0, 0, -1], () => A.shackle(k, { w: .3, l: .46 })) })
}
/** What lies on it. */
function deck1(k, { late, army }) {
  // the driver's visor on the left, the machine gun on the right
  A.on(k, [.95, 2.7, 3.86], [0, .34, .94], () => { k.plate(rect(1.02, .5, .05), .16, { b: .04 }); k.at(0, .16, .02, () => { k.box(.62, .05, .13, { m: 'ink', b: 0 }); k.at(0, .02, .15, () => k.box(.8, .12, .13, { b: .035 })) }); k.at(0, .1, -.22, () => k.box(.86, .22, .12, { b: .04 })) })
  A.on(k, [-.89, 2.7, 3.86], [0, .34, .94], () => A.ballMount(k, { r: .33, hood: true, lean: .35 }))
  if (late) k.at(0, 3.02, 3.74, () => A.lamp(k, .17)); else k.mirror(() => k.at(2.3, 2.42, 4.02, () => A.lamp(k, .18, { foot: .3 })))
  // the roof: two round hatches with periscopes, the plate over the engine with its lid, four gratings
  k.mirror(() => { k.at(1.47, 3.07, 2.87, () => { A.roundHatch(k, .47, { hinge: PI / 2 }); k.at(-.08, .1, .12, () => A.periscope(k, { s: .9, turning: false }), [0, -.5, 0]) })
    k.at(1.74, 3.07, -2.38, () => A.louvre(k, 1.62, 1.28, { n: 6, cross: 1 })); k.at(1.74, 3.07, -4.16, () => A.louvre(k, 1.62, .72, { kind: 'cast', n: 3, cross: 5 })); k.at(1.74, 3.07, -3.42, () => A.roundHatch(k, .15, { grip: false, hinge: null, rimmed: false })) })
  k.at(0, 3.07, -3.1, () => { k.plate(rect(1.6, 2.5, .06), .05, { b: .02 }); k.at(0, .05, .1, () => A.roundHatch(k, .44, { grip: false })); k.at(-.32, .05, -.86, () => A.mushroom(k, .27, .2)); k.at(.4, .05, -.9, () => A.roundHatch(k, .16, { grip: false, hinge: null })) })
  // tools and cables along both edges
  k.at(2.42, 3.07, .9, () => A.cable(k, [[0, .07, 2.3], [.04, .07, 1.2], [0, .07, 0], [.03, .07, -1.6], [.0, .08, -2.6]])); k.at(-2.42, 3.07, .9, () => A.cable(k, [[0, .07, 2.3], [-.04, .07, 1.2], [0, .07, 0], [-.03, .07, -1.6], [0, .08, -2.6]]))
  k.at(2.12, 3.07, 1.5, () => A.tool(k, 'rods')); k.at(-2.1, 3.07, 1.85, () => A.tool(k, 'sledge')); k.at(-2.1, 3.07, .2, () => A.tool(k, 'axe')); k.at(2.1, 3.07, -.9, () => A.tool(k, 'cutter')); k.at(-2.12, 3.07, -1.1, () => A.tool(k, 'extinguisher'))
  A.on(k, [.1, 2.31, 4.55], [0, .97, .25], () => A.tool(k, 'shovel', 1.05), [1, 0, 0])
  // the back: two upright exhausts with their shields, the hand starter between them, the jack
  k.mirror(() => k.at(.66, 0, -4.86, () => { k.at(0, late ? 1.72 : 1.5, 0, () => A.exhaust(k, { r: .23, h: late ? 1.5 : 1.74, shield: late ? 'half' : 'full', bend: late })); k.at(0, 1.62, .06, () => A.brick(k, .5, .3, .4)) }))
  A.on(k, [0, 2.42, -4.62], [0, 0, -1], () => { k.plate(oval(.2, .36, 6), .08, { b: .03 }); k.at(0, .08, 0, () => k.lathe([[.1, 0], [.1, .06], [0, .07]], { n: 10 })) }); A.on(k, [0, 1.42, -4.62], [0, 0, -1], () => A.roundHatch(k, .19, { grip: false, hinge: null }))
  k.mirror(() => A.on(k, [1.28, 1.4, -4.62], [0, 0, -1], () => { k.plate(oval(.2, .28, 6), .06, { b: .02 }); k.lathe([[.13, .05], [.13, .12], [0, .14]], { n: 10 }) }))
  A.on(k, [-1.85, 2.16, -4.62], [0, 0, -1], () => A.tool(k, 'jack', .9), [1, 0, 0]); k.at(2.15, 2.2, -4.82, () => A.bin(k, .74, .34, .34, { straps: 0 }))
  if (!late) k.mirror(() => {
    // the air filters for sand and dust: two drums a side, with pipes to the engine
    for (const [x, z] of [[2.36, -4.92], [1.82, -4.88]]) k.at(x, 2.5, z, () => k.lathe([[.12, 0], [.27, .28], [.27, .74], [.24, .8], [0, .82]], { n: 13, hi: [2] }))
    k.tube([[1.74, 3.1, -4.7], [1.42, 3.22, -4.5], [.95, 3.26, -3.9], [.5, 3.22, -3.3]], .13, { n: 8, m: 'main', step: 3 }); k.at(1.16, 3.24, -4.18, () => k.lathe([[.12, -.04], [.17, -.04], [.17, .04], [.12, .04]], { axis: 'z', n: 12, m: 'frame', hi: [2] }), [0, -2.5, 0])
    k.tube([[1.56, 2.94, -4.86], [2.1, 3.02, -4.86], [2.4, 3.02, -4.9]], .12, { n: 7, m: 'main', step: 2 })
  })
  k.mirror(() => A.on(k, [2.68, 2.79, late ? .5 : 1.0], [1, 0, 0], () => A.wrapMark(k, army, .28)))
  k.at(-2.2, 3.07, -1.72, () => A.aerial(k, 1.9))
}
/** The horseshoe turret with its flat roof that falls to the front. */
const RING1 = [[0, 2.08], [1.39, 2.08], [1.66, 1.32], [1.85, .69], [1.94, .1], [1.88, -.5], [1.66, -1.02], [1.28, -1.45], [.72, -1.78], [0, -1.89]]
function turret1(k, { late }) {
  const roof = (x, z) => (z > .69 ? 1.36 - (z - .69) * .155 : 1.36)
  k.lathe([[1.6, -.02], [1.6, .16]], { n: 28, m: 'frame' })
  A.shell(k, [A.slice(RING1, .14), A.slice(RING1, roof)], { b: .06, floor: false })
}
function fittings1(k, { late }) {
  if (late) k.at(.86, 1.36, -.69, () => A.castCupola(k, { r: .72, h: .3, mg: false })); else k.at(.86, 1.36, -.69, () => A.drumCupola(k))
  k.at(-1.02, 1.36, -.2, () => A.boxHatch(k, .84, .74, { h: late ? .14 : .09 })); k.at(...(late ? [0, 1.33, .95] : [-.92, 1.36, -1.18]), () => A.mushroom(k, .28, .16))
  if (late) { k.at(-.92, 1.36, -1.14, () => A.roundHatch(k, .2, { grip: false, hinge: null })); k.at(-1.0, 1.3, .74, () => A.periscope(k)) }
  // the bin on the back, round like the turret
  A.arc(k, [1.86, 2.62], [.22, 1.2], [PI - .46, PI + .46], { axis: 'y', n: 6 }); for (const [a, b] of [[-.48, -.012], [.012, .48]]) A.arc(k, [1.93, 2.68], [1.18, 1.3], [PI + a, PI + b], { axis: 'y', n: 3 })
  k.mirror(s => {
    // slits, ports and the eyes to lift it by
    A.on(k, [1.76, .82, 1.02], [.95, 0, .3], () => { k.lathe([[.2, 0], [.2, .04], [.16, .07], [0, .07]], { n: 14, hi: [1] }); k.at(0, .075, 0, () => k.box(.05, .02, .22, { m: 'ink', b: 0 }), [0, PI / 2, 0]) })
    for (const [x, z] of [[1.55, 1.66], [1.86, -.6]]) A.on(k, [x, .62, z], [x, 0, z * .5], () => k.lathe([[.08, 0], [.08, .1], [.12, .11], [.12, .16], [0, .17]], { n: 10, hi: [3] }))
    if (!late) k.at(1.78, 1.02, 1.16, () => A.smokeTubes(k), [0, .3, 0])
    const port = late && s < 0; A.on(k, [1.5, .72, -1.24], [1.3, 0, -1.06], () => (port ? (k.lathe([[.4, 0], [.4, .06], [.36, .1], [0, .11]], { n: 22, hi: [1] }), k.at(0, .06, -.4, () => k.box(.5, .12, .14, { b: .03 }))) : late ? null : (k.lathe([[.3, 0], [.3, .06], [.26, .1], [0, .1]], { n: 18, hi: [1] }), k.at(0, .1, 0, () => k.box(.14, .08, .28, { b: .03 })))))
    if (late) for (const [x, z, n] of s < 0 ? [[1.93, .3, [1, 0, .06]], [1.93, 0, [1, 0, 0]]] : [[1.93, .28, [1, 0, .06]], [1.93, -.02, [1, 0, 0]], [1.9, -.32, [1, 0, -.12]], [1.82, -.62, [1, 0, -.35]]]) A.on(k, [x, .76, z], n, () => A.spareTrack(k, 1, A.castLink({ guides: 2 }), 1.0, .27, { bar: false }))
  })
}
/** The gun shield and the 88 mm L/56, from the trunnions on: y = 0 is the axis of the barrel. */
function gun1(k, { late }) {
  A.slabMantlet(k, { two: !late })
  let tip; k.moving('recoil', [0, 0, 1], () => {
    A.barrel(k, [[.6, .29], [1.88, .28], [1.9, .22], [3.26, .205], [3.32, .165], [late ? 6.12 : 5.98, .135]], { open: false })
    tip = late ? A.brake(k, 6.1, .135, { R: .2, l: .72 }) : A.brake(k, 5.96, .135, { R: .26, l: .92 })
  })
  return { mouth: [[0, 0, tip]] }
}
const tiger1 = late => (rig, u) => {
  const o = { late, army: u.army }, camo = late ? camo43(3) : u.army === 'dak' ? [A.patches({ size: 3, cover: .42, seed: 4, m: 'panel' })] : [], c = { camo, paste: late }
  A.tigerGear(rig, { steel: late })
  rig.add('body', null, k => { A.prism(k, [[4.2, 2.3], [4.2, .76], [-4.2, .76], [-4.5, 1.1], [-4.5, 2.3]], { w: 3.24, b: 0 }); A.coat(k, c, () => hull1(k, o)); A.coat(k, { camo }, () => deck1(k, o)) })
  const tur = rig.node(null, [0, 3.07, 0]), g = rig.node(tur, [0, .6, 2.1])
  rig.add('turret', tur, k => { A.coat(k, { ...c, off: [3, 0, 9] }, () => turret1(k, o)); A.coat(k, { camo, off: [3, 0, 9] }, () => fittings1(k, o)) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo: camo.map(l => ({ ...l })), off: [5, 1, 2] }, () => { r = gun1(k, o) }); return r })
  return { tur }
}
// Tiger I, early: upright box hull, broad rubber-tyred dish wheels, horseshoe turret with the tall drum cupola, smoke tubes, two lamps, big muzzle brake, air filters at the back.
models['de-tiger-1-early'] = { family: 'de-tiger', real: true, paint: { ...STEEL, main: '#69727a', panel: '#59626a', trim: '#8a6a48' }, paints: { dak: { main: '#bf9d60', panel: '#8d8a62', trim: '#8a6a48' } }, build: tiger1(false) }
// Tiger I, late: the same box and turret, but all-steel wheels, the low cast cupola, one lamp in the middle, a slim muzzle brake, spare links on the turret and ridged paste under three colours.
models['de-tiger-1-late'] = { family: 'de-tiger', real: true, paint: YELLOW, build: tiger1(true) }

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
    k.at(.56, 3.46, -5.46, () => A.roundHatch(k, .26, { grip: false, hinge: null }))
    // a cable in a long loop on the side, rods and tools between its two runs
    const P = (z, y) => [lean(y) + .06, y, z]; A.cable(k, [P(1.64, 3.13), P(.6, 2.92), P(-1.4, 2.8), P(-4.2, 2.66), P(-5.3, 2.7), P(-5.66, 2.96), P(-5.3, 3.2), P(-3.6, 3.28), P(-1.6, 3.16), P(.5, 3.2)], { r: .05, step: 2 })
    A.on(k, P(-1.5, 2.98), [.905, .425, 0], () => A.tool(k, 'rods'), [0, 0, 1])
    A.on(k, P(3.1, 3.16), [.905, .425, 0], () => A.tool(k, 'shovel', 1.05), [0, 0, 1])
  })
  k.at(2.02, 3.42, 1.9, () => A.tool(k, 'sledge')); k.at(-2.02, 3.42, 1.9, () => A.tool(k, 'axe')); k.at(-2.04, 3.42, -.6, () => A.tool(k, 'bar'))
  k.at(0, 3.42, -4.95, () => { k.plate(rect(1.9, 2.0, .06), .04, { b: .015 }); k.at(0, .04, .66, () => A.roundHatch(k, .38, { grip: false, hinge: null })); k.at(0, .04, -.14, () => k.lathe([[.3, 0], [.3, .05], [0, .06]], { n: 14 })) })
  // the back plate leans: two exhausts out of cast hoods, the starter, the jack, spare shoes
  const R = [0, -.49, -.87], back = (x, y, fn, up) => A.on(k, [x, y, -6.05 + (3.42 - y) * .566], R, fn, up)
  k.mirror(() => { back(.68, 2.2, () => { A.prism(k, [[-.46, 0], [-.42, .34], [.1, .46], [.4, .36], [.44, 0]].map(([a, b]) => [a, b]), { w: .84, b: 0 }) }); k.tube([[.68, 2.3, -5.72], [.68, 2.75, -5.98], [.68, 3.3, -6.2], [.68, 3.56, -6.36], [.68, 3.62, -6.66]], .115, { m: 'frame', n: 9, step: 3 }); back(1.24, 1.42, () => { k.plate(rect(.44, .46, .08), .07, { b: .02 }); k.lathe([[.15, .06], [.15, .14], [0, .16]], { n: 10 }) }) })
  back(0, 1.5, () => { k.lathe([[.42, 0], [.42, .06], [.36, .09], [.12, .09], [.1, .16], [0, .16]], { n: 18, hi: [1] }) }); back(0, 1.18, () => A.tool(k, 'jack', .85), [1, 0, 0]); back(1.7, 3.0, () => A.spareTrack(k, 1, A.royalLinks[0], .8, .26, { bar: false })); back(-1.62, 2.86, () => k.box(.62, .16, .6, { foot: true, b: .03 }))
  k.at(-2.1, 3.42, -4.86, () => A.aerial(k, 1.9))
}
const HATCH = [[-.56, .42], [.3, .42], [.5, .22], [.5, -.34], [.38, -.46], [-.3, -.46], [-.56, -.2]]
/** The production turret: a long wedge. Low and high outline, and a roof that falls to the front and to the back. */
const LOW2 = [[0, 2.62], [1.18, 2.62], [2.3, .4], [2.36, -.35], [2.2, -1.25], [1.38, -3.86], [0, -3.86]], TOP2 = [[0, 2.32], [.87, 2.32], [1.6, .43], [1.64, -.4], [1.55, -1.31], [.93, -3.5], [0, -3.5]]
const roof2 = (x, z) => 1.74 - Math.max(0, z - .43) * .2 - Math.max(0, -1.31 - z) * .165, wall2 = (i, y0 = .16) => [[LOW2[i][0], y0, LOW2[i][1]], [LOW2[i + 1][0], y0, LOW2[i + 1][1]], [TOP2[i + 1][0], roof2(...TOP2[i + 1]), TOP2[i + 1][1]], [TOP2[i][0], roof2(...TOP2[i]), TOP2[i][1]]]
function turret2(k) { k.lathe([[1.7, -.02], [1.7, .18]], { n: 26, m: 'frame' }); A.shell(k, [A.slice(LOW2, .16), A.slice(TOP2, roof2)], { b: .06 }) }
function fittings2(k, { army }) {
  k.at(.8, 1.73, -.45, () => A.castCupola(k, { r: .77, h: .42 })); k.at(-1.0, 1.74, -.78, () => A.boxHatch(k, .88, .64)); k.at(-1.14, 1.74, .22, () => A.mushroom(k, .22, .13)); k.at(-.36, 1.74, .02, () => A.roundHatch(k, .26, { grip: false, hinge: null })); k.at(0, 1.68, -1.68, () => A.mushroom(k, .3, .16)); k.at(-.78, 1.62, 1.08, () => A.periscope(k, { s: 1.15 }))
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
