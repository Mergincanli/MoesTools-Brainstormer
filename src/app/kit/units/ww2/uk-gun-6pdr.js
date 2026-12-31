// The 6-pounder and its American sister, the 57 mm M1, ready to fire: trails open, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { lerp } from '../../forms.js'
import { flank, bar, bore, round, strap } from './uk-gun-17pdr.js'
import { M, beam, box, gunTube, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'

export const models = {}
const PI = Math.PI
/** American olive drab, a little lighter than on a tank: a gun is small in its picture. */
export const OLIVE = { main: '#69683f', frame: '#46463a', trim: '#a08a5a', panel: '#3a3b2c', metal: '#8a887a', rubber: '#353432', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 30, ...o })
/** The American combat wheel of this gun: a bar tyre, a broad flat ring with ten bolts, a raised dish behind it with five half-moon hand holes at its edge and five nuts, a hub that stands far out with the ring of its pin. */
export const wheel6 = (k, r, w) => {
  const h = w / 2, q = r * .63; tire(k, r, w, { tread: 'bar', rim: .6, n: 24 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame' })
  lx(k, [[q, h * .6], [q * 1.02, h * .82], [q * .97, h * .86], [q * .94, h * .74], [q * .7, h * .74], [q * .69, h * .4], [q * .66, h * .42], [q * .6, h * .62], [q * .5, h * .74], [q * .28, h * .8], [q * .27, h * .98], [q * .2, h * 1.02], [q * .185, h * 1.24], [q * .1, h * 1.3], [0, h * 1.3]], { m: 'main', hi: [1, 8] })
  k.one(() => { for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * PI * 2; put(k, [h * .555, 0, 0], [1, 0, 0], () => k.at(0, 0, q * .62, () => k.plate([[-.17, .075], [-.135, -.02], [-.07, -.075], [.07, -.075], [.135, -.02], [.17, .075], [0, .1]].map(([x, y]) => [x * q, y * q]), h * .14, { m: 'ink', b: 0 })), [0, Math.cos(a), Math.sin(a)]) } })
  k.one(() => { for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * PI * 2; k.at(h * .73, Math.cos(a) * q * .82, Math.sin(a) * q * .82, () => lx(k, [[r * .032, 0], [r * .03, r * .035], [r * .014, r * .038], [r * .012, r * .055], [0, r * .056]], { n: 6, m: 'metal' })) } })
  k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(h * .755, Math.cos(a) * q * .42, Math.sin(a) * q * .42, () => lx(k, [[r * .044, 0], [r * .04, r * .05], [r * .016, r * .054], [r * .014, r * .075], [0, r * .076]], { n: 6, m: 'metal' })) } })
  k.at(h * 1.1, -q * .3, 0, () => lx(k, [[.016, -.006], [.028, -.006], [.028, .006], [.016, .006], [.016, -.006]], { n: 12, m: 'metal' }))
}

/** Where the bore lies at the trunnions of this carriage, and where they are. */
export const BORE6 = { Y: .95, T: -.12 }

/** The gun itself, its bore along y = 0, z = 0 the trunnions: a slim smooth tube, a collar on the slide, the breech ring with an upright eye and a cut from above, the lever beside it. muzzle: how far the tube reaches. end(k, z, r): what sits on it, else a plain swell. Returns where the muzzle is. */
export function gun6(k, { muzzle = 2.12, end } = {}) {
  const swell = end ? [[muzzle, .05]] : [[muzzle - .2, .0525], [muzzle - .1, .057], [muzzle - .02, .059], [muzzle, .056]]
  gunTube(k, [[-.62, .074], [.29, .072], [.3, .066], [1.1, .06], ...swell], { bore: .0315, n: 20 }); let z = muzzle; if (end) z = end(k, muzzle, .05)
  k.lathe([[.07, .27], [.084, .275], [.084, .345], [.066, .35]], { axis: 'z', m: 'main', n: 20, hi: [1] }); k.at(0, -.08, .31, () => box(k, .1, .04, .07, { b: .008 }))
  // the ring in front of the breech has eight sides
  k.lathe([[.07, -.64], [.1, -.62], [.1, -.53], [.078, -.51]], { axis: 'z', m: 'main', n: 8, hi: [1] })
  bar(k, [[-.112, -.2], [.112, -.2], [.112, .06], [.085, .092], [-.085, .092], [-.112, .06]], -.72, -.62, { b: .008 })
  bar(k, [[-.112, -.2], [.112, -.2], [.112, .06], [.085, .092], [.056, .092], [.056, .01], ...round([0, .012], .056, PI / 2, PI * 1.5, 8), [-.056, .092], [-.085, .092], [-.112, .06]], -.86, -.72, { b: .008 })
  k.at(0, 0, -.722, () => { k.lathe([[.036, -.006], [.05, -.006], [.05, 0]].reverse(), { axis: 'z', m: 'metal', n: 16 }); k.lathe([[0, -.009], [.038, -.009]], { axis: 'z', m: 'ink', n: 14 }) })
  // the eye by which the gun is lifted, the bolt and the lever of the breech
  flank(k, .0, [[-.6, .08], [-.63, .2], [-.685, .2], [-.72, .08]], .1, { b: .01 }); for (const s of [1, -1]) k.at(s * .0505, .15, -.657, () => k.lathe([[.024, 0], [0, .002]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'ink', n: 12 }))
  k.at(-.085, .08, -.7, () => k.lathe([[.026, 0], [.026, .035], [0, .04]], { m: 'metal', n: 6 })); k.at(-.09, .08, -.8, () => k.lathe([[.018, 0], [.018, .13], [.012, .14], [0, .14]], { m: 'metal', n: 10 }))
  k.at(0, -.1, -.862, () => { box(k, .15, .11, .014, { m: 'metal', b: .003 }); k.at(.06, .06, -.02, () => box(k, .1, .035, .03, { b: .006 })) }); k.at(.05, -.04, -.88, () => k.rod(.011, .12, { axis: 'x', m: 'metal', n: 8 }))
  return z
}
/** What it slides on, which stays when the gun runs back: a round tube with its rails under the barrel, a domed cap in front with a ring of bolts; and the plate that guards the shoulder of the layer, at the left. */
export function slide6(k) {
  k.at(0, -.165, 0, () => {
    k.lathe([[0, -.5], [.084, -.49], [.084, .66], [.098, .665], [.098, .705], [.09, .71], [.082, .75], [.055, .78], [.028, .785], [.028, .81], [0, .815]], { axis: 'z', m: 'main', n: 20, hi: [2] })
    k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; k.at(Math.sin(a) * .098, Math.cos(a) * .098, .67, () => k.lathe([[.013, 0], [.013, .05], [0, .055]], { axis: 'z', m: 'main', n: 6 })) } })
    for (const s of [1, -1]) { k.at(s * .066, .085, .1, () => box(k, .035, .024, 1.1, { b: .005 })); k.at(s * .078, .05, .1, () => box(k, .012, .05, 1.1, { b: .003 })); rivets(k, [s * .086, .035, -.3], [s * .086, .035, .56], 7, [s, .2, 0], .011) }
  })
  // the shoulder plate with its two holes, on an arm
  k.at(.185, 0, 0, () => { panel(k, [[0, -.075, -.56], [0, -.06, -.62], [0, -.065, -.84], [0, -.1, -.88], [0, -.27, -.88], [0, -.3, -.85], [0, -.29, -.72], [0, -.22, -.58]], { out: [1, 0, 0], th: .014, hi: [1] }); for (const [a, b, r] of [[-.2, -.65, .03], [-.17, -.69, .022]]) k.at(.002, a, b, () => k.lathe([[r, 0], [0, .003]], { axis: 'x', m: 'ink', n: 10 })); k.at(.002, -.25, -.83, () => box(k, .006, .05, .025, { m: 'ink' })) }); beam(k, [.06, -.16, -.5], [.18, -.16, -.62], .03, .05); pipe(k, [[.1, -.05, -.5], [.17, -.03, -.62], [.13, -.04, -.76]], .01, 'metal')
}

/** One leg of the trail, for the left side: a girder that drops behind the axle and runs level to a pointed spade. at: its hinge, open: how far it swings out. eye: the towing eye, on one leg only. */
export function leg6(k, at, open, { l = 2.62, eye = false } = {}) {
  k.at(...at, () => {
    const g = -at[1], top = [[-.04, .13], [.34, .075], [l - .02, .085]], low = [[l - .02, -.03], [.5, -.075], [.2, -.09], [-.04, -.06]]
    flank(k, 0, [...top, ...low], .105, { b: .01 }); for (const s of [1, -1]) { beam(k, [s * .05, .078, .36], [s * .05, .088, l - .1], .016, .018, { b: 0 }) }
    for (const z of [.5, 1.5]) k.at(.054, .0, z, () => { box(k, .008, .06, .05, { m: 'ink' }); k.at(.004, .0, -.05, () => box(k, .012, .1, .03, { b: .003 })) }); pipe(k, [[.054, .02, .9], [.085, .0, .92], [.085, .0, 1.02], [.054, .02, 1.04]], .01)
    k.lathe([[0, -.1], [.045, -.1], [.045, .16], [.03, .17], [0, .17]], { m: 'main', n: 12, hi: [2] })
    // the lifting frame on top near the end and the lock of the two legs
    for (const s of [1, -1]) k.at(s * .03, .1, l - .62, () => box(k, .02, .04, .05, { b: .004 })); pipe(k, [[.03, .1, l - .62], [.03, .16, l - .58], [.03, .16, l - .3], [.03, .09, l - .26]], .012); pipe(k, [[-.03, .1, l - .62], [-.03, .16, l - .58], [-.03, .16, l - .3], [-.03, .09, l - .26]], .012); k.at(0, .16, l - .44, () => box(k, .07, .018, .05, { b: .004 }))
    k.at(0, .12, l - .12, () => k.lathe([[0, -.09], [.032, -.09], [.032, .09], [0, .09]], { axis: 'x', m: 'main', n: 12, hi: [2] }))
    // the spade: a blade folded like a V, with three webs up to the girder
    const h = -.03, zb = l + .04, p = (x, y, z) => [x, y, z]; for (const s of [1, -1]) panel(k, [p(0, h + .02, zb - .02), p(s * .2, h + .02, zb - .07), p(s * .22, -.24, zb - .02), p(s * .13, g + .05, zb + .02), p(0, g + .01, zb + .07)], { out: [s * .2, 0, 1], th: .014, hi: [3] })
    for (const s of [1, 0, -1]) flank(k, s * .13, [[l - .3, h + .01], [zb - .04, h + .01], [zb + .0 + (s ? -.02 : .04), g + .07], [zb - .09, -.26]], .014, { b: 0 }); k.at(0, h + .02, l - .1, () => box(k, .32, .018, .2, { b: .005 }))
    if (eye) { pipe(k, [[0, .06, l - .1], [0, .06, l + .12], [0, .0, l + .3], [0, -.03, l + .42]], .028, 'main', 10); k.at(0, -.035, l + .5, () => k.lathe([[.045, -.022], [.08, -.022], [.08, .022], [.045, .022], [.045, -.022]], { m: 'metal', n: 16 })) } else k.at(0, .03, l, () => k.lathe([[0, 0], [.03, 0], [.03, .06], [0, .065]], { axis: 'z', m: 'metal', n: 10 }))
  }, [0, PI - open, 0])
}
/** The carriage below: the axle, the fixed lower shield with a short ear at the left and a tall wing at the right that stands out over the wheel, the curved bed the gun turns on, both legs. */
export function carriage6(k, { open = .5 } = {}) {
  k.at(-.72, .395, 0, () => k.rod(.045, 1.44, { axis: 'x', m: 'main', n: 12 })); flank(k, 0, [[.2, .33], [.2, .55], [-.2, .55], [-.3, .5], [-.3, .4], [-.1, .33]], .62, { b: .014 })
  for (const s of [1, -1]) { k.at(s * .66, .395, 0, () => k.lathe([[0, -.03], [.1, -.03], [.1, .03], [0, .03]], { axis: 'x', m: 'main', n: 16, hi: [2] })); flank(k, s * .42, [[.16, .34], [.16, .5], [-.3, .62], [-.36, .6], [-.36, .4], [-.1, .33]], .26, { b: .012 }) }
  k.mirror(s => leg6(k, [.4, .5, -.34], open, { eye: s < 0 }))
  const z = y => .245 - (y - .3) * .06, P = [[-.665, .32], [-.675, .815], [-.7, .84], [-.9, .85], [-.925, .875], [-.93, 1.2], [-.91, 1.235], [-.81, 1.24], [-.79, 1.22], [-.535, .84], [-.49, .7], [-.44, .62], [-.38, .585], [.38, .585], [.44, .64], [.48, .74], [.5, .9], [.53, .93], [.655, .93], [.675, .9], [.665, .32]], q = panel(k, P.map(([x, y]) => [x, y, z(y)]), { out: [0, 0, 1], th: .012, hi: [6, 8, 12, 16] })
  for (const s of [1, -1]) { rivets(k, [s * .64, .8, z(.8)], [s * .64, .4, z(.4)], 4, q.n, .013); if (s > 0) for (const x of [.57, .61]) pipe(k, [[s * x, .86, z(.86)], [s * x, .85, z(.86) + .025], [s * x, .78, z(.8) + .025], [s * x, .77, z(.77)]], .008, 'main', 5); k.at(s * .5, .36, .26, () => box(k, .06, .06, .04, { b: .008 })) }
  // the angle iron that stiffens the tall wing
  beam(k, [-.525, .46, z(.46) + .008], [-.845, 1.17, z(1.17) + .008], .034, .012, { b: .003 }); beam(k, [-.51, .467, z(.46) + .016], [-.83, 1.177, z(1.17) + .016], .008, .03, { b: 0 }); rivets(k, [-.555, .5, z(.5) + .014], [-.835, 1.12, z(1.12) + .014], 5, q.n, .012); for (const y of [.95, 1.12]) rivets(k, [-.885, y, z(y)], [-.885, y, z(y)], 1, q.n, .012)
  panel(k, [[.69, .33, .25], [.71, .27, .33], [-.71, .27, .33], [-.69, .33, .25]], { out: [0, 1, .6], th: .012, hi: [1] })
  // the bed: a box with a curved front, its lid, the pin and the hook for the ropes
  const arc = Array.from({ length: 9 }, (_, i) => { const x = lerp(-.36, .36, i / 8); return [x, .235 + .19 * (1 - (x / .36) ** 2)] }), body = [...arc, [.36, .1], [-.36, .1]]
  k.at(0, .37, 0, () => k.loft([{ y: 0, p: body }, { y: .19, p: body }], { m: 'main', top: false })); k.at(0, .56, 0, () => k.plate([...arc.map(([x, y]) => [x * 1.03, y + .012]), [.37, .06], [-.37, .06]], .016, { b: .006 }))
  k.at(0, .575, .3, () => k.lathe([[.045, 0], [.04, .035], [.02, .045], [0, .045]], { m: 'metal', n: 12, hi: [1] })); for (const x of [-.2, .2]) k.at(x, .576, .25, () => box(k, .06, .012, .03, { b: .003 })); for (const x of [-.27, -.13, .13, .27]) { const y = .235 + .19 * (1 - (x / .36) ** 2); rivets(k, [x, .53, y], [x, .4, y], 2, [x * 2, 0, 1], .012) }
  k.at(0, .47, .425, () => { box(k, .07, .06, .03, { b: .006 }); k.at(0, -.01, .02, () => k.lathe([[.022, -.01], [.038, -.01], [.038, .01], [.022, .01], [.022, -.01]], { axis: 'x', m: 'metal', n: 12 })) })
}
/** The upper shield, which turns with the gun: a middle that leans back and gets narrow below, a wavy upper edge, wings that sweep back and stand higher at their corners. With the box of the sight, the cap over the trunnion, the four hooks and the rivets. */
export function shield6(k, { box: sightBox = true } = {}) {
  const z = y => -.035 - (y - .77) * .36, zw = (x, y) => -.21 - .713 * (Math.abs(x) - .57) - .065 * (y - 1.25), top = x => 1.245 + .024 * Math.cos(x / .345 * PI * 2), n = [0, .34, .94]
  const N = 24, wave = Array.from({ length: N + 1 }, (_, i) => { const x = lerp(.57, -.57, i / N); return [x, top(x)] }), low = y => .26 + (y - .5) / .745 * .31
  panel(k, [...wave, [-.26, .5], [.26, .5]].map(([x, y]) => [x, y, z(y)]), { out: n, th: .012, hi: Array.from({ length: N }, (_, i) => i) })
  panel(k, [[.46, 1.19], [-.46, 1.19], [-.3, .72], [.3, .72]].map(([x, y]) => [x, y, z(y) - .035]), { out: n, th: .01 })
  for (const s of [1, -1]) {
    const w = [[.57, top(.57)], [.63, 1.262], [.7, 1.296], [.77, 1.31], [.83, 1.305], [.86, 1.28], [.865, .9], [.84, .87], [.7, .845], [.655, .81], [.645, .6], [.302, .6]], q = panel(k, w.map(([x, y]) => [s * x, y, zw(x, y)]), { out: [s * .57, 0, .8], th: .012, hi: [0, 1, 2, 3, 4] })
    for (const [x, y] of [[.7, 1.2], [.78, 1.1], [.6, .9]]) rivets(k, [s * x, y, zw(x, y)], [s * x, y, zw(x, y)], 1, q.n, .012)
    if (s > 0) put(k, [.555, .83, zw(.555, .83)], q.n, () => { k.lathe([[.115, 0], [.115, .012], [.095, .02], [.088, .03], [.06, .06], [.03, .072], [0, .075]], { m: 'main', n: 20, hi: [1] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.cos(a) * .104, .012, Math.sin(a) * .104, () => k.lathe([[.01, 0], [0, .008]], { n: 5, m: 'main' })) } }) })
  }
  const on = (x, y) => [x, y, z(y) + .001]
  for (const [a, b, c] of [[[.02, 1.23], [.02, 1.0], 5], [[-.02, 1.23], [-.02, 1.0], 5], [[-.12, 1.16], [-.12, 1.02], 3], [[.12, 1.18], [.12, 1.1], 2], [[-.3, 1.2], [-.24, .96], 4], [[-.42, 1.1], [-.34, 1.1], 2], [[-.22, .7], [-.2, .58], 2], [[.22, .7], [.2, .58], 2]]) rivets(k, on(...a), on(...b), c, n, .013)
  for (const [x, y] of [[-.42, 1.17], [-.4, 1.0], [.17, 1.18], [.17, 1.03]]) put(k, on(x, y), n, () => { k.plate([[-.04, 0], [-.03, -.018], [.03, -.018], [.04, 0], [.03, .018], [-.03, .018]], .012, { b: .004 }); pipe(k, [[0, .01, 0], [-.004, .04, -.004], [-.012, .075, .01], [-.02, .09, .04]], .009, 'main', 6) })
  if (sightBox) put(k, on(.325, 1.02), n, () => { k.at(0, .09, 0, () => box(k, .17, .18, .14, { b: .008 })); k.at(0, .006, 0, () => box(k, .23, .012, .2, { b: .004 })) }), k.at(.325, 1.085, z(1.02) + .172, () => k.at(-.03, .0, 0, () => k.lathe([[.032, 0], [0, .003]], { axis: 'z', m: 'ink', n: 12 }), [0, 0, 0], [1, 1.35, 1]))
  // blocks on both sides of the barrel where the cradle comes through
  for (const s of [1, -1]) k.at(s * .13, .86, .0, () => box(k, .09, .15, .1, { b: .012 }))
}
/** What the layer has behind the shield: the bell of the elevating gear, its rack, the telescope. */
export function layer6(k) {
  k.at(0, .62, -.12, () => box(k, .3, .12, .3, { b: .014 })); for (const s of [1, -1]) flank(k, s * .15, [[.02, .56], [.02, .9], [-.06, .94], [-.2, .94], [-.26, .86], [-.3, .56]], .035, { b: .008 })
  k.at(.27, .69, -.42, () => { k.lathe([[.085, 0], [.1, .0], [.1, .016], [.085, .02]], { m: 'metal', n: 18, hi: [2] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; beam(k, [Math.cos(a) * .09, .01, Math.sin(a) * .09], [Math.cos(a) * .035, .13, Math.sin(a) * .035], .025, .01, { b: 0 }) } }); k.lathe([[.042, .12], [.042, .15], [.03, .16], [.03, .24], [0, .24]], { m: 'main', n: 12 }) }); k.at(.25, .99, -.4, () => box(k, .1, .12, .1, { b: .012 })); beam(k, [.15, .96, -.3], [.24, .97, -.38], .05, .06); k.at(.3, 1.08, -.3, () => box(k, .025, .24, .035, { m: 'metal', b: .004 }))
  k.at(.33, 1.09, -.5, () => k.lathe([[0, 0], [.03, 0], [.034, .02], [.034, .06], [.022, .08], [.022, .3], [0, .3]], { axis: 'z', m: 'frame', n: 10, hi: [2] }))
}
/** The whole gun from its parts. looks: the wheel; gun: what gun6 takes. */
export function build6(rig, { looks = wheel6, gun = {}, up = .035, shield = {}, r = .4, w = .21 } = {}) {
  const { Y, T } = BORE6
  roll(rig, [[.8, 0, r, w]], (k, a, b) => looks(k, a, b), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage6(k)))
  const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { shield6(k, shield); layer6(k) })); let end = 0
  const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, T, () => { slide6(k); k.moving('recoil', [0, 0, 0], () => { end = gun6(k, gun); if (!gun.end) bore(k, end + .001, .056, .0315) }) }, [-up, 0, 0])))
  rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end) * M, (T + Math.cos(up) * end) * M]] }; return { tur }
}

// 57 mm M1: small and low, a slim bare barrel without a brake, a shield with a wavy edge and high corners, a second shield below with a short ear at the left and a tall wing over the right wheel, a round tube under the barrel with a domed cap, American combat wheels with fat tyres.
models['us-gun-57mm-m1-towed'] = { family: 'uk-gun-6pdr', real: true, paint: OLIVE, build: rig => build6(rig) }
