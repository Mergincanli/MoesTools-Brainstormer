// The Goliath, a tracked charge on a wire. Measured from photographs of the complete ones in Saumur and Copenhagen. One metre is 1.7, +X is the left side, z = 0 the middle.
// Made to be used again: gearG (its small running gear) and bodyG (the box between the tracks).
import { rect } from '../../shape.js'
import { sheet as folded } from '../../forms.js'
import * as A from './armour.js'
import { YELLOW } from './fr-hotchkiss.js'
import { painted, stencil } from './rolling.js'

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
  half: .635, w: .3, pitch: .118, in: .02, sag: .004, link: linkG, road: [{ at: [.85], y: .19, r: .1, look: small }, { at: [.62, .18, -.26], y: .165, r: .1, look: small }, { at: [-.7], y: .18, r: .1, look: small }], sprocket: { at: [1.075, .47], r: .24, look: toothed }, idler: { at: [-1.19, .43], r: .185, look: spokedG }, rollers: { at: [[.6, .79], [-.46, .795]], r: .1, look: small },
  still: k => k.one(() => { for (const [z, y] of [[1.075, .47], [-1.19, .43]]) k.at(-.2, y, z, () => k.rod(.045, .2, { axis: 'x', n: 8 })); for (const [z, y] of [[.6, .79], [-.46, .795]]) k.at(-.2, y, z, () => k.rod(.03, .2, { axis: 'x', n: 6 })) }),
})
/** The box between the tracks, .74 wide: a sloping nose between two round cheeks with one eye for a rope, the air hood of the petrol engine with its grating in front, the lid over the drum of wire, on each side the box of an engine's part with a round lid and a rain flap, and the rail along it. */
export function bodyG(k) {
  const H = .37
  A.prism(k, [[.89, .845], [.905, .81], [.99, .8], [1.3, .48], [1.31, .45], [1.2, .28], [1.04, .215], [-.5, .215], [-1.02, .4], [-1.27, .56], [-1.29, .66], [-1.2, .82], [-.82, .91]], { w: H * 2, b: .015 })
  // cheeks, thick and round, with their bolts
  const C = [1.05, .5], R = .3, cheek = [[.5, .8], [.86, .87], ...[72, 55, 38, 18, -4, -28, -52, -78].map(a => [C[0] + Math.cos(a * PI / 180) * R, C[1] + Math.sin(a * PI / 180) * R]), [.5, .22]]
  k.mirror(() => { k.at(.413, 0, 0, () => A.prism(k, cheek, { w: .08, b: .014 })); k.one(() => { for (const a of [66, 34, 2, -34]) k.at(.36, C[1] + Math.sin(a * PI / 180) * .25, C[0] + Math.cos(a * PI / 180) * .25, () => lx(k, [[0, -.022], [.019, -.022], [.019, .03], [0, .03]], { n: 6 })) }); k.at(.46, .845, .93, () => lx(k, [[0, -.02], [.02, -.02], [.02, .035], [0, .035]], { n: 6 })) })
  k.at(0, 0, 0, () => { A.prism(k, [[1.13, .665], [1.36, .56], [1.4, .52], [1.38, .47], [1.31, .45]], { w: .022, b: 0 }); for (const s of [1, -1]) k.at(s * .012, .513, 1.365, () => lx(k, s > 0 ? [[.022, 0], [0, .002]] : [[0, -.002], [.022, 0]], { m: 'ink', n: 8 })) }); k.at(0, .457, 1.31, () => A.brick(k, .72, .03, .03))
  // the deck, its joint, the cap of the tank, the plug beside it
  folded(k, [[H + .01, .855, .89], [-H - .01, .855, .89], [-H - .01, .915, -.62], [H + .01, .915, -.62]], .022, { b: .006 }); k.at(-H, .915, -.635, () => k.rod(.012, H * 2, { axis: 'x', n: 6, m: 'main' })); k.one(() => { for (const x of [-.33, 0, .33]) k.at(x, .86, .85, () => bolt(k, .014)); for (const x of [-.34, .34]) for (const z of [.02, -.3, -.56]) k.at(x, .9, z, () => bolt(k, .013)) })
  k.at(0, .925, -.68, () => { k.lathe([[.052, 0], [.052, .02], [.064, .024], [.064, .045], [.05, .055], [0, .055]], { n: 16, hi: [3], m: 'metal' }) }); k.at(.2, .912, -.5, () => { k.lathe([[.045, 0], [.03, .012], [.03, .016]], { n: 10 }); k.lathe([[.03, .012], [0, .012]], { n: 9, m: 'ink' }) })
  // the hood: open in front behind a grating, its back corners cut off, a long slope to the deck in the middle
  k.mirror(() => { sheet(k, [[.375, .96, .83], [.37, 1.005, .3], [.372, .895, .2], [.38, .85, .8]], .02); sheet(k, [[.37, 1.005, .3], [.11, 1.005, -.02], [.14, .905, -.12], [.372, .895, .2]], .016); sheet(k, [[.11, 1.005, -.02], [.13, .91, -.36], [.14, .905, -.12]], .014) })
  folded(k, [[.375, .962, .83], [.37, 1.008, .3], [.11, 1.008, -.02], [-.11, 1.008, -.02], [-.37, 1.008, .3], [-.375, .962, .83]], .022, { b: .012 }); sheet(k, [[.11, 1.005, -.02], [-.11, 1.005, -.02], [-.13, .91, -.36], [.13, .91, -.36]], .016)
  k.at(0, .9, .775, () => A.brick(k, .71, .11, .012, { m: 'ink' })); k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .054, .9, .786, () => A.brick(k, .009, .1, .008)); for (const y of [.885, .918]) k.at(0, y, .787, () => A.brick(k, .71, .009, .008)) })
  // the lever on the deck with its peg
  k.tube([[.33, .93, .16], [.24, 1.03, .06], [.12, 1.035, -.1], [0, 1.0, -.2], [-.12, .965, -.31], [-.2, .945, -.36]], .015, { n: 6, step: 3 }); k.at(-.2, .925, -.365, () => k.lathe([[.026, 0], [.026, .05], [0, .055]], { n: 8 })); k.at(.335, .89, .16, () => { k.lathe([[.03, 0], [.03, .05], [.021, .055], [.021, .19], [.012, .2], [.012, .23], [0, .235]], { n: 9, m: 'frame' }) })
  // behind: the lid over the wire between two side plates
  k.mirror(() => k.at(H, 0, 0, () => A.prism(k, [[-.44, .93], [-.8, .985], [-1.24, .82], [-1.29, .64], [-1.1, .5], [-.44, .6]], { w: .02, b: 0 }))); sheet(k, [[H, .93, -.65], [-H, .93, -.65], [-H, .975, -.8], [H, .975, -.8]], .018); sheet(k, [[H, .975, -.8], [-H, .975, -.8], [-H, .815, -1.23], [H, .815, -1.23]], .018)
  A.on(k, [0, .74, -1.265], [0, .3, -1], () => { k.plate(rect(.6, .07, .02), .012, { m: 'ink', b: 0 }) })
  // the frame of bent tubes that leads the wire over the tracks
  { const q = .73, L = (x, y) => [x, y, -1.52 - (y - .61) * .4], E = [[-.42, .61], [-.62, .61], [-.7, .625], [-q, .67], [-q, .72], [-.7, .77], [-.62, .785], [-.42, .785]]
    k.tube([L(0, .765), ...E.map(([x, y]) => L(-x, y)).reverse(), L(0, .61), ...E.map(([x, y]) => L(x, y)), L(0, .765)], .016, { n: 6, step: 2 }); k.mirror(() => { k.tube([L(.33, .61), L(.33, .775)], .014, { n: 6, step: 1 }); k.tube([[H - .01, .65, -1.27], [.42, .63, -1.4], L(.5, .61)], .014, { n: 6, step: 2 }); k.tube([[H - .01, .76, -1.24], [.4, .775, -1.42], L(.46, .785)], .014, { n: 6, step: 2 }); for (const y of [.65, .76]) k.at(H + .012, y, -1.24, () => A.brick(k, .02, .05, .07)) }) }
  k.mirror(s => {
    // the side box with the steps that carry the rollers
    k.at(.565, 0, 0, () => A.prism(k, [[.6, .24], [.62, .6], [.56, .66], [-.43, .66], [-.46, .62], [-.46, .24]], { w: .39, b: .016 })); k.at(.5, 0, 0, () => A.prism(k, [[.44, .65], [.4, .77], [-.31, .77], [-.35, .65]], { w: .26, b: .012 })); for (const z of [.56, -.42]) k.at(.58, .69, z, () => A.brick(k, .22, .07, .13))
    A.on(k, [.76, .49, s > 0 ? -.17 : -.165], [1, 0, 0], () => { k.plate(rect(.5, .28, .04), .012, { b: .005 }); const id = k.piece; k.one(() => { for (const x of [-.22, 0, .22]) for (const z of [-.115, .115]) k.at(x, .01, z, () => bolt(k, .013)) }); k.at(s > 0 ? -.03 : .03, .014, 0, () => stencil(k, '290', .11, { m: 'trim', on: id })); painted(k, id, () => k.at(s > 0 ? .19 : -.19, .012, 0, () => k.plate(rect(.016, .21), .003, { m: 'trim', b: 0 }))) })
    // the round lid of the starter with its swinging handle, the socket beside it
    k.at(.76, .465, .3, () => { lx(k, [[.112, 0], [.112, .014], [.1, .02], [.03, .022], [.026, .034], [0, .034]], { n: 20, hi: [1] }); k.at(.036, -.028, .03, () => A.brick(k, .014, .1, .022), [.75, 0, 0]) }); k.at(.76, .465, .135, () => { lx(k, [[.036, 0], [.036, .045], [.026, .047]], { n: 10, hi: [1] }); lx(k, [[.026, .03], [0, .03]], { n: 8, m: 'ink' }) }); k.one(() => { for (const [z, y] of [[.54, .58], [.54, .29]]) A.on(k, [.76, y, z], [1, 0, 0], () => bolt(k, .013)) })
    // the rain flap over the slots for air
    k.at(.69, .663, .05, () => A.brick(k, .1, .012, .68, { m: 'ink' })); sheet(k, [[.58, .79, .4], [.58, .79, -.3], [.7, .765, -.28], [.7, .765, .4]], .014); sheet(k, [[.7, .765, .4], [.7, .765, -.28], [.785, .69, -.27], [.785, .69, .41]], .014); for (const z of [.4, -.285]) sheet(k, [[.6, .785, z], [.7, .765, z], [.785, .69, z], [.62, .66, z]], .01)
    // the rail with its turned-up ends, the spring at its back
    k.at(.71, 0, 0, () => A.prism(k, [[.88, .36], [.93, .3], [.76, .2], [-.6, .2], [-.76, .29], [-.7, .32], [-.55, .255], [.62, .255]], { w: .1, b: 0 })); sheet(k, [[.6, .33, .62], [.6, .39, .9], [.765, .37, .89], [.765, .26, .64]], .014); k.one(() => { for (const [z, y] of [[.84, .3], [.44, .228], [.02, .228], [-.42, .228]]) A.on(k, [.76, y, z], [1, 0, 0], () => bolt(k, .016)) })
    // behind the side box: on the left the drum of the silencer, on the right a small case
    if (s > 0) k.at(.55, .5, -.44, () => k.lathe([[0, -.5], [.02, -.5], [.02, -.42], [.055, -.38], [.06, -.36], [.06, 0]], { axis: 'z', n: 12, m: 'frame', hi: [4] })); else k.at(.63, .52, -.58, () => k.box(.24, .34, .26, { b: .016 }))
  })
}
// Goliath: knee-high; two pointed track loops as high as the low box between them, which has a sloping nose and a raised air hood with a grating in front; a toothed wheel in front, a spoked one behind, a round lid in each side box, and behind a wide frame of bent tubes over which the wire trails out. No crew, no gun.
models['de-goliath-303'] = { family: 'de-goliath', real: true, paint: { ...YELLOW, trim: '#a23a24' }, paints: { dak: { main: '#cdb585' } }, build(rig, u) {
  gearG(rig)
  rig.add('body', null, k => { bodyG(k); k.tube([[.06, .74, -1.27], [.06, .7, -1.45], [.05, .64, -1.54], [.03, .3, -1.6], [-.02, .03, -1.64], [-.18, .016, -1.68], [-.3, .016, -1.6]], .012, { n: 5, m: 'rubber', step: 4 }) })
  rig.main = rig.add('main', null, k => { for (const x of [-.1, .1]) k.at(x, .812, .95, () => A.brick(k, .1, .008, .042, { m: 'metal' })); return { mouth: [0, .5, 1.3] } })
} }
