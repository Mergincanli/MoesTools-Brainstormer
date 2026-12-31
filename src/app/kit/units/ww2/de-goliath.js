// The Goliath, a tracked charge on a wire. Measured from the museum piece in Bovington and photographs of others. One metre is 1.7, +X is the left side, z = 0 the middle.
// Made to be used again: gearG (its small running gear) and bodyG (the box between the tracks).
import { rect } from '../../shape.js'
import { sheet as folded } from '../../forms.js'
import * as A from './armour.js'
import { YELLOW } from './fr-hotchkiss.js'

export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }, lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 14, ...o }), sheet = (k, p, h) => folded(k, p, h, { b: h * .4 })
const bolt = (k, r = .016) => k.lathe([[r, 0], [r * .8, r * .8], [0, r]], { n: 5 })
/** A link: a thin plate, a sharp bar across it whose ends stick out, two teeth inside. */
const linkG = (k, w, p) => { A.brick(k, w * .9, .018, p * .9, { m: 'frame' }); A.prism(k, [[-p * .26, .006], [p * .16, .006], [p * .06, .05], [-p * .12, .05]], { w: w + .03, b: 0, m: 'metal' }); for (const s of [1, -1]) k.at(s * w * .26, -.03, 0, () => A.brick(k, .02, .05, p * .5, { m: 'frame' })) }
const toothed = (k, r) => {
  lx(k, [[0, -.05], [r - .03, -.05], [r - .01, -.03], [r - .01, .03], [r - .03, .05], [r * .5, .04], [r * .28, .06], [r * .24, .1], [r * .12, .115], [0, .115]], { n: 20, hi: [3] })
  k.one(() => { ring(10, a => k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.03, p: rect(.05, .09) }, { y: .075, p: rect(.03, .024) }], { low: false }), [a, 0, 0])); ring(5, a => k.at(.05, Math.cos(a) * r * .62, Math.sin(a) * r * .62, () => lx(k, [[r * .19, 0], [0, .003]], { m: 'ink', n: 10 }))); ring(5, a => k.at(.055, Math.cos(a) * r * .52, Math.sin(a) * r * .52, () => A.brick(k, .03, r * .62, .02), [a, 0, 0]), PI / 5) })
}
const spokedG = (k, r) => {
  lx(k, [[r - .045, -.05], [r - .01, -.05], [r, -.035], [r, .035], [r - .01, .05], [r - .045, .05], [r - .05, 0], [r - .045, -.05]], { n: 18, hi: [4] }); lx(k, [[0, -.05], [.05, -.05], [.05, .05], [.03, .08], [0, .08]], { n: 10 })
  k.one(() => ring(6, a => k.at(0, Math.cos(a) * r * .5, Math.sin(a) * r * .5, () => A.brick(k, .035, r * .84, .034), [a, 0, 0])))
}
const small = (k, r) => { lx(k, [[0, -.075], [r - .012, -.075], [r, -.06], [r, .06], [r - .012, .075], [r * .5, .068], [r * .4, .085], [0, .085]], { n: 13, hi: [3] }); k.at(.086, 0, 0, () => A.brick(k, .004, r * .5, .014, { m: 'ink' })) }
/** The running gear of the Goliath: a toothed wheel in front, a spoked one behind, five small wheels on the ground, two rollers high up that make the track a pointed loop. */
export const gearG = rig => A.gear(rig, {
  half: .645, w: .24, pitch: .118, in: .02, sag: .004, link: linkG, road: [{ at: [.86], y: .185, r: .1, look: small }, { at: [.56, .14, -.28], y: .165, r: .1, look: small }, { at: [-.7], y: .18, r: .1, look: small }], sprocket: { at: [1.13, .4], r: .25, look: toothed }, idler: { at: [-1.19, .43], r: .185, look: spokedG }, rollers: { at: [[.56, .765], [-.45, .785]], r: .1, look: small },
  still: k => k.one(() => { for (const [z, y] of [[1.13, .4], [-1.19, .43]]) k.at(-.2, y, z, () => k.rod(.045, .2, { axis: 'x', n: 8 })); for (const [z, y] of [[.56, .765], [-.45, .785]]) k.at(-.2, y, z, () => k.rod(.03, .2, { axis: 'x', n: 6 })) }),
})
/** The box between the tracks: a round nose between two cheek plates, the raised lid of the charge, the lid over the drum of wire, on each side the box of an engine with its round hole and its rain flap, and the rail along it. */
export function bodyG(k) {
  A.prism(k, [[.8, .915], [1.0, .775], [1.16, .63], [1.255, .5], [1.265, .4], [1.2, .28], [1.04, .215], [-.5, .215], [-1.02, .4], [-1.2, .5], [-1.21, .64], [-.82, .915]], { w: .92, b: .02 })
  // cheeks with their bolts, the eyes for a rope
  const C = [1.03, .465], R = .3, cheek = [[.7, .93], [.86, .905], ...[58, 38, 18, -4, -28, -52, -78].map(a => [C[0] + Math.cos(a * PI / 180) * R, C[1] + Math.sin(a * PI / 180) * R]), [.7, .19]]
  k.mirror(() => {
    k.at(.468, 0, 0, () => A.prism(k, cheek, { w: .024, b: 0 })); k.one(() => { for (const a of [62, 28, -10, -50]) k.at(.448, C[1] + Math.sin(a * PI / 180) * .245, C[0] + Math.cos(a * PI / 180) * .245, () => lx(k, [[0, -.03], [.02, -.03], [.02, .055], [0, .055]], { n: 6 })) })
    k.at(.36, 0, 0, () => { A.prism(k, [[1.12, .62], [1.32, .6], [1.35, .55], [1.32, .5], [1.2, .5]], { w: .026, b: 0 }); k.at(.0135, .55, 1.3, () => lx(k, [[.024, 0], [0, .002]], { m: 'ink', n: 8 })); k.at(-.0135, .55, 1.3, () => lx(k, [[0, -.002], [.024, 0]], { m: 'ink', n: 8 })) })
  })
  k.at(-.47, .905, .8, () => k.rod(.02, .94, { axis: 'x', n: 7, m: 'main' }))
  // the deck and what is on it
  k.at(0, .912, .215, () => k.plate(rect(.98, 1.14, .02), .024, { b: .008 })); k.at(0, .93, .2, () => { k.plate(rect(.6, .54, .015), .085, { b: .035 }); k.one(() => { for (const x of [-.24, .24]) for (const z of [-.21, .21]) k.at(x, .083, z, () => bolt(k)) }) })
  k.one(() => { for (const x of [-.45, .45]) for (const z of [.7, .44, -.04, -.28]) k.at(x, .935, z, () => bolt(k, .014)); for (const x of [-.2, .2]) k.at(x, .935, .74, () => bolt(k, .014)) })
  k.at(-.2, .936, -.21, () => { k.plate(rect(.17, .13), .004, { m: 'ink', b: 0 }); k.lathe([[.034, 0], [.034, .05], [.024, .06], [0, .06]], { n: 8 }) })
  // behind: the lid of the wire, its hinge, its round pane, its bent sides
  k.at(-.47, .928, -.385, () => k.rod(.018, .94, { axis: 'x', n: 6, m: 'main' })); k.one(() => { for (const x of [-.36, -.12, .12, .36]) k.at(x, .93, -.4, () => A.brick(k, .09, .02, .1)) }); k.at(0, .912, -.61, () => k.plate(rect(.96, .4, .015), .018, { b: .006 })); k.at(-.1, .93, -.58, () => { k.lathe([[.075, 0], [.075, .012], [.055, .014]], { n: 14, hi: [1] }); k.lathe([[.055, .008], [0, .008]], { n: 12, m: 'glass' }) })
  sheet(k, [[.48, .93, -.81], [-.48, .93, -.81], [-.48, .655, -1.225], [.48, .655, -1.225]], .018); k.mirror(() => { sheet(k, [[.478, .93, -.42], [.478, .93, -.81], [.478, .655, -1.225], [.478, .56, -1.225], [.478, .8, -.8], [.478, .84, -.42]], .014); k.one(() => { for (const z of [-.5, -.76, -1.1]) A.on(k, [.486, z < -1 ? .67 : .86, z], [1, 0, 0], () => bolt(k, .013)) }) })
  A.on(k, [0, .57, -1.206], [0, 0, -1], () => { k.plate(rect(.56, .1, .02), .012, { b: 0 }); k.at(0, .012, 0, () => A.brick(k, .4, .008, .045, { m: 'ink' })) })
  k.mirror(s => {
    // the engine's box, its door, the round hole, the filler
    k.at(.6, 0, 0, () => A.prism(k, [[.6, .24], [.6, .6], [.57, .635], [-.52, .635], [-.55, .6], [-.55, .24]], { w: .3, b: .016 })); k.at(.54, 0, 0, () => A.prism(k, [[.5, .62], [.46, .75], [-.36, .75], [-.4, .62]], { w: .17, b: .012 }))
    A.on(k, [.75, .43, -.25], [1, 0, 0], () => { k.plate(rect(.54, .32, .03), .012, { b: .005 }); k.one(() => { for (const x of [-.23, .23]) for (const z of [-.12, .12]) k.at(x, .01, z, () => bolt(k, .014)) }) })
    k.at(.75, .43, .27, () => { lx(k, [[.115, 0], [.115, .012], [.098, .016]], { n: 18, hi: [1] }); lx(k, [[.098, .012], [0, .012]], { n: 16, m: 'ink' }) }); k.at(.75, .43, .09, () => { lx(k, [[.036, 0], [.036, .05], [.024, .052]], { n: 9, hi: [1] }); lx(k, [[.024, .046], [0, .046]], { n: 7, m: 'ink' }) }); k.one(() => { for (const [z, y] of [[.54, .58], [.54, .29], [.06, .58], [.06, .29]]) A.on(k, [.75, y, z], [1, 0, 0], () => bolt(k, .013)) })
    // the rain flap over the slot for air
    k.at(.7, .632, .03, () => A.brick(k, .1, .012, .74, { m: 'ink' })); sheet(k, [[.6, .765, .42], [.6, .765, -.34], [.765, .665, -.34], [.765, .665, .42]], .016); for (const z of [.42, -.34]) sheet(k, [[.6, .765, z], [.765, .665, z], [.62, .64, z]], .012)
    // the rail with its turned-up ends
    k.at(.71, 0, 0, () => A.prism(k, [[.76, .3], [.84, .25], [.72, .19], [-.58, .19], [-.72, .235], [-.66, .3], [-.55, .245], [.6, .245]], { w: .1, b: 0 })); sheet(k, [[.6, .3, .6], [.6, .3, .8], [.765, .3, .78], [.765, .25, .6]], .014); k.one(() => { for (const z of [.72, .3, -.12, -.5]) A.on(k, [.76, .22, z], [1, 0, 0], () => bolt(k, .015)) })
  })
}
// Goliath: knee-high; two pointed track loops as high as the low box between them, which has a round nose and a square raised lid; a toothed wheel in front, a spoked one behind, a round hole in each side box, and the wire that trails out behind. No crew, no gun.
models['de-goliath-303'] = { family: 'de-goliath', real: true, paint: { ...YELLOW }, paints: { dak: { main: '#cdb585', trim: '#9a7d4e' } }, build(rig, u) {
  gearG(rig)
  rig.add('body', null, k => { bodyG(k); k.tube([[.06, .57, -1.2], [.06, .5, -1.32], [.03, .2, -1.36], [-.04, .03, -1.34], [-.2, .02, -1.28], [-.32, .02, -1.36], [-.26, .02, -1.45], [-.1, .02, -1.44]], .014, { n: 5, m: 'rubber', step: 4 }) })
  rig.main = rig.add('main', null, k => { k.at(0, 1.012, .2, () => A.handle(k, .16, .03)); return { mouth: [0, .5, 1.3] } })
} }
