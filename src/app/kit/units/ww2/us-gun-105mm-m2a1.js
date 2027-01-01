// The American 105 mm field howitzer on its carriage with split trails.
import { rect } from '../../shape.js'
import { mark } from './marks.js'
import { M, beam, box, breech, brick, gunTube, handWheel, kit, painted, panel, pipe, put, real, rivets, roll, slideTrough, tire } from './rolling.js'

export const models = {}
const PI = Math.PI, OLIVE = { main: '#6d6b43', frame: '#3b3b31', trim: '#8f8258', panel: '#565538', metal: '#8a887a', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 26, ...o })
const cut = (k, p, t, o) => k.at(0, 0, 0, () => k.plate(p.map(([x, y]) => [x, -y]), t, { b: .006, low: true, ...o }), [PI / 2, 0, 0]) // an outline [x, y] as a plate that faces +Z, t thick

/** The combat wheel of the howitzer M2 carriage: a big bar tyre, a flat rim with a ring of eighteen bolts, and a raised, nearly closed dish in it: only six small half-moon hand holes at its edge, six nuts around the hub. */
export const howitzerWheel = (k, r, w) => {
  const h = w / 2, q = r * .64; tire(k, r, w, { tread: 'bar', rim: .62, n: 22 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame' })
  lx(k, [[q, h * .58], [q * 1.02, h * .8], [q * .96, h * .84], [q * .93, h * .62], [q * .76, h * .6], [q * .745, h * .52], [q * .73, h * .6], [q * .69, h * .74], [q * .55, h * .84], [q * .45, h * .8], [q * .3, h * .8], [q * .29, h * .9], [q * .25, h * .9], [q * .24, h * .78], [q * .17, h * .82], [q * .15, h * 1.0], [q * .09, h * 1.08], [0, h * 1.1]], { m: 'main', n: 36, hi: [1, 7] })
  k.one(() => { for (let i = 0; i < 6; i++) put(k, [h * .68, 0, 0], [1, 0, 0], () => k.at(0, 0, q * .7, () => k.plate([[-.11, .032], [-.085, -.015], [-.045, -.045], [0, -.055], [.045, -.045], [.085, -.015], [.11, .032], [0, .055]].map(([a, b]) => [a * q * 1.35, b * q * 1.35]), h * .1, { m: 'ink', b: 0 })), [0, Math.cos(i / 6 * PI * 2 + PI / 6), Math.sin(i / 6 * PI * 2 + PI / 6)]) })
  k.one(() => { for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * PI * 2; k.at(h * .6, Math.cos(a) * q * .85, Math.sin(a) * q * .85, () => lx(k, [[r * .022, 0], [r * .02, r * .03], [0, r * .034]], { n: 6, m: 'metal' })) } })
  k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(h * .8, Math.cos(a) * q * .38, Math.sin(a) * q * .38, () => lx(k, [[r * .036, 0], [r * .034, r * .045], [0, r * .05]], { n: 6, m: 'metal' })) } })
}
/** One leg of a split trail as a box of steel plates, in place for the left side: at = its hinge, l long, turned out by open, down to the ground; a wide spade with ribs, handles, clips. draw: the bar with the towing eye, tipped up at its end. */
export function boxTrail(k, at, l, open, { y1 = .27, draw = false } = {}) {
  const drop = Math.asin((at[1] - y1) / l)
  k.at(...at, () => {
    // now it runs back along +Z
    k.at(0, 0, 0, () => k.lathe([[0, -.15], [.075, -.15], [.075, .15], [.05, .17], [0, .17]], { n: 14, hi: [2] })); k.at(0, 0, .12, () => box(k, .17, .24, .26, { b: .015 })); k.at(0, 0, l / 2, () => k.loft([{ y: -l / 2 + .05, p: rect(.125, .21, .008) }, { y: l * .05, p: rect(.125, .19, .008) }, { y: l / 2, p: rect(.115, .13, .008) }], { m: 'main' }), [PI / 2, 0, 0])
    for (const s of [1, -1]) rivets(k, [s * .0628, .06, .35], [s * .06, .035, l - .25], 12, [s, 0, 0], .01)
    // the lock that holds the cradle on the road, two handles, a socket for the handspike, clips
    k.at(0, .1, l * .33, () => { box(k, .15, .035, .24, { b: .006 }); k.at(0, .055, 0, () => { k.loft([{ y: -.04, p: rect(.1, .16) }, { y: .04, p: rect(.07, .07) }], { m: 'main' }); k.at(-.06, .02, 0, () => k.rod(.02, .12, { axis: 'x', m: 'metal', n: 8 })) }); k.one(() => { for (const x of [.055, -.055]) for (const z of [.09, -.09]) k.at(x, .02, z, () => k.lathe([[.014, 0], [.012, .014], [0, .016]], { n: 6, m: 'metal' })) }) })
    for (const t of [.52, .86]) pipe(k, [[.06, .02, l * t], [.12, .03, l * t + .01], [.12, .03, l * t + .2], [.06, .02, l * t + .21]], .013, 'main', 6); k.at(-.1, .04, l * .62, () => k.rod(.03, .06, { axis: 'x', n: 10 })); k.at(.0, .1, l * .7, () => box(k, .05, .05, .07, { b: .008 })); pipe(k, [[-.075, .05, l * .4], [-.075, .035, l * .84]], .014, 'trim', 6); for (const t of [.45, .78]) k.at(-.07, .045 - t * .012, l * t, () => box(k, .03, .05, .03, { m: 'metal', b: .004 }))
    // the spade: a blade that stands in the ground, a plate that keeps it from sinking, ribs between them
    k.at(0, 0, l, () => { const w = .24, e = .26; panel(k, [[w, .05, -.02], [-w, .05, -.02], [-w, -.25, .085], [w, -.25, .085]], { out: [0, 0, 1], th: .018, hi: [0] }); k.at(0, -.075, -.17, () => box(k, w * 2, .018, .3, { b: .004 })); for (const s of [1, -1]) panel(k, [[s * w, -.07, -.31], [s * w, .05, -.03], [s * w, -.25, .08], [s * w, -.12, -.3]], { out: [s, 0, 0], th: .014 }); for (const s of [1, -1]) panel(k, [[s * .1, -.25, .09], [s * .1, .05, -.01], [s * .1, .05, .05], [s * .1, -.12, .11]], { out: [s, 0, 0], th: .012 }); k.at(0, .03, .0, () => box(k, .16, .16, .12, { b: .012 })); k.at(-.13, .075, .0, () => k.rod(.028, .26, { axis: 'x', m: 'metal', n: 9 })); return e }, [drop, 0, 0])
    if (draw) k.at(0, .09, l + .03, () => { k.at(0, 0, .0, () => box(k, .09, .1, .12, { b: .012 })); beam(k, [0, .02, .02], [0, .25, .47], .055, .055); k.at(0, .28, .535, () => k.lathe([[.045, -.02], [.078, -.024], [.078, .024], [.045, .02], [.045, -.02]], { n: 18, m: 'metal' }), [-.45, 0, 0]) }); else k.at(0, .08, l + .02, () => k.at(0, 0, 0, () => k.lathe([[0, 0], [.02, 0], [.02, .4], [.014, .42], [0, .42]], { axis: 'z', m: 'main', n: 8 }), [-.55, 0, 0]))
  }, [drop, PI - open, 0])
}
/** A coil spring along +Z from 0, l long. */
const spring = (k, l, r = .055, n = 9) => { k.lathe([[r * .5, 0], [r * .5, l]], { axis: 'z', n: 6, m: 'frame' }); k.one(() => { for (let i = 0; i < n; i++) k.at(0, 0, (i + .5) * l / n, () => k.lathe([[r * .8, -l / n * .42], [r * 1.05, 0], [r * .8, l / n * .42]], { axis: 'z', n: 10, m: 'metal' })) }) }

/** Everything of the howitzer that points up and down, but does not jump back: the open trough behind, the long box under the barrel with its front block, the plates with three holes at the trunnions. Its middle is the trunnion, along +Z. */
export function howitzerCradle(k) {
  k.at(0, -.035, 0, () => slideTrough(k, -1.38, -.02, { w: .29, h: .13, lip: .045 })); k.at(0, -.1, -1.4, () => box(k, .36, .1, .05, { b: .01 })); for (const s of [1, -1]) k.at(s * .16, -.09, -1.3, () => { box(k, .05, .12, .2, { b: .01 }); rivets(k, [s * .026, 0, -.07], [s * .026, 0, .07], 3, [s, 0, 0], .012, 'metal') })
  k.at(0, -.1, .59, () => box(k, .27, .14, 1.26, { b: .012 })); for (const s of [1, -1]) k.at(s * .137, -.045, .62, () => box(k, .03, .03, 1.2, { b: .005 })); k.at(0, -.1, 1.27, () => { box(k, .32, .2, .13, { b: .02 }); k.at(0, -.105, .02, () => box(k, .36, .03, .2, { b: .006 })); for (const s of [1, -1]) k.at(s * .075, .01, .065, () => k.lathe([[.038, 0], [.038, .012], [.022, .014], [.022, .03], [0, .032]], { axis: 'z', n: 10, m: 'metal' })) })
  for (const s of [1, -1]) { panel(k, [[s * .175, -.12, .17], [s * .175, .02, .18], [s * .175, .3, -.02], [s * .175, .36, -.1], [s * .175, .33, -.17], [s * .175, .02, -.32], [s * .175, -.12, -.3]], { out: [s, 0, 0], th: .03, hi: [1, 2] }); for (const [y, z, r] of [[.255, -.1, .036], [.155, -.09, .045], [.04, -.13, .05]]) put(k, [s * .176, y, z], [s, 0, 0], () => k.lathe([[r, .002], [0, .003]], { m: 'ink', n: 14 })); k.at(s * .175, 0, 0, () => k.at(0, 0, 0, () => lx(k, [[0, 0], [.07, 0], [.07, .035], [.045, .05], [0, .05]], { n: 16, hi: [2] }), [0, 0, 0], [s, 1, 1])) }
}
/** The howitzer itself, what jumps back: barrel, breech, the round recoil cylinder above the barrel and the two yokes that hold them together. The bore is at y = .1. Returns its muzzle. */
export function howitzer(k) {
  k.at(0, .1, 0, () => { k.at(0, 0, -.2, () => breech(k, .32, .3, .44, { bore: .058, open: 1 })); gunTube(k, [[-.24, .128], [.02, .128], [.04, .12], [1.04, .114], [1.05, .132], [1.13, .132], [1.14, .108], [1.8, .09], [1.81, .095], [1.86, .092]], { bore: .054, n: 24 }) })
  k.at(0, .1, 1.09, () => k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(Math.sin(a) * .13, Math.cos(a) * .13, 0, () => brick(k, .02, .02, .05, { m: 'metal' }), [0, 0, -a]) } }))
  k.at(0, .32, 0, () => { k.lathe([[0, -.32], [.06, -.32], [.076, -.3], [.076, .98], [.088, .99], [.088, 1.2], [.072, 1.215], [0, 1.215]], { axis: 'z', n: 22, hi: [1, 5] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(Math.sin(a) * .05, Math.cos(a) * .05, 1.215, () => k.lathe([[.012, 0], [0, .004]], { axis: 'z', n: 7, m: 'ink' })) } }) })
  const yoke = [[-.165, -.03], [.165, -.03], [.165, .06], [.14, .16], [.092, .235], [.1, .33], [.07, .395], [0, .42], [-.07, .395], [-.1, .33], [-.092, .235], [-.14, .16], [-.165, .06]]; for (const z of [.42, .98]) k.at(0, 0, z, () => cut(k, yoke, .07))
  // the feet of the front yoke run back along the box
  for (const s of [1, -1]) panel(k, [[s * .16, .1, .985], [s * .16, -.03, .985], [s * .16, -.03, .52], [s * .16, .0, .52], [s * .16, .02, .8]], { out: [s, 0, 0], th: .03 }); k.at(0, .235, .0, () => cut(k, [[-.09, -.05], [.09, -.05], [.09, .06], [-.09, .06]], .07))
  return [0, .1, 1.87]
}

// M2A1 105 mm howitzer: a short thick barrel with a round cylinder above it and a long square box below, no brake at its muzzle; on each side a bent shield with a flap that folds up over the tyre, and a tall narrow plate close to the barrel; a hinged apron with the star between two big lorry wheels; two long box trails, spread, with wide spades and the towing eye.
models['us-gun-105mm-m2a1-towed'] = {
  family: 'us-gun-105mm-m2a1', real: true, paint: OLIVE,
  build(rig) {
    const T = [0, 1.17, .04], UP = -.26
    roll(rig, [[.96, 0, .51, .23]], howitzerWheel, { steer: 99 })
    rig.add('body', null, k => real(k, () => {
      // the axle and the lower carriage, the trails on their hinges
      k.at(-.84, .51, 0, () => k.rod(.058, 1.68, { axis: 'x', m: 'main', n: 12 })); for (const s of [1, -1]) k.at(s * .8, .51, 0, () => lx(k, [[0, -.05], [.15, -.05], [.16, 0], [.15, .04], [0, .04]], { n: 18 })); k.at(0, .55, -.02, () => box(k, .62, .2, .34, { b: .025 })); for (const s of [1, -1]) k.at(s * .37, .56, -.17, () => { for (const y of [.115, -.115]) k.at(0, y, .03, () => box(k, .2, .035, .24, { b: .008 })) }); k.at(0, .66, -.02, () => k.lathe([[.22, -.02], [.22, .03], [.18, .05], [0, .05]], { n: 22, hi: [1] }))
      k.mirror(s => boxTrail(k, [.37, .56, -.18], 3.32, .42, { draw: s < 0 }))
      // the shields over the tyres: a plate, above it the flap on two hinges, a strap behind each
      k.mirror(() => {
        const z = y => .1 - (y - .7) * .14, P = [[1.105, 1.09], [1.105, 1.36], [.51, 1.36], [.51, 1.2], [.55, 1.13], [.51, 1.05], [.52, .9], [.53, .66], [.8, .66], [.81, 1.02], [.88, 1.09]], Q = [[1.105, 1.375], [1.095, 1.65], [1.05, 1.69], [.56, 1.69], [.515, 1.65], [.51, 1.375]], at = y => 1.375 + (y - 1.375) * .96, zz = y => z(1.375) - (y - 1.375) * .36
        const a = panel(k, P.map(([x, y]) => [x, y, z(y)]), { out: [0, .1, 1], th: .012, hi: [1] }), b = panel(k, Q.map(([x, y]) => [x, at(y), zz(y)]), { out: [0, .1, 1], th: .012, hi: [1, 2, 3] })
        for (const x of [.68, 1.0]) { put(k, [x, 1.35, z(1.35) - .02], a.n.map(v => -v), () => { k.plate([[-.045, .0], [.045, .0], [.03, -.09], [0, -.11], [-.03, -.09]].map(([x, y]) => [x, y]), .012, { b: .003 }); k.at(-.045, .014, .025, () => k.rod(.014, .09, { axis: 'x', n: 8 })); k.at(0, 0, .07, () => box(k, .08, .014, .06, { b: .003 })) }); rivets(k, [x - .025, 1.31, z(1.31) + .002], [x + .025, 1.31, z(1.31) + .002], 2, a.n, .012); rivets(k, [x - .025, 1.42, zz(1.42) + .002], [x + .025, 1.42, zz(1.42) + .002], 2, b.n, .012) }
        pipe(k, [[.84, 1.48, zz(1.48) - .035], [.84, 1.24, z(1.24) - .045]], .012, 'metal', 6); beam(k, [.72, .52, -.02], [.71, 1.24, z(1.24) - .03], .075, .02, { up: [0, 0, 1] }); rivets(k, [.7, .8, z(.8) + .002], [.7, 1.25, z(1.25) + .002], 4, a.n, .013)
      })
      // the apron: a strip, and the flap that hangs in front of the axle, with the star; a drag bar in its clips
      const n = panel(k, [[.7, .64, .2], [.7, .5, .22], [-.7, .5, .22], [-.7, .64, .2]], { out: [0, 0, 1], th: .012, hi: [3] }).n, f = panel(k, [[.7, .49, .225], [.7, .15, .254], [.68, .13, .256], [-.68, .13, .256], [-.7, .15, .254], [-.7, .49, .225]], { out: [0, 0, 1], th: .012, hi: [5] })
      kit(k, [0, .325, .243], f.n, () => painted(k, f.id, () => mark(k, 'us', .13 * M))); for (const x of [-.52, -.2, .2, .52]) put(k, [x, .495, .226], n, () => { box(k, .1, .018, .1, { b: .004 }); k.at(-.05, .014, 0, () => k.rod(.013, .1, { axis: 'x', n: 7 })) }); rivets(k, [.64, .61, .206], [-.64, .61, .206], 9, n, .012); for (const s of [1, -1]) beam(k, [s * .45, .57, .19], [s * .42, .56, .1], .04, .06)
      k.at(-.98, .6, .27, () => k.rod(.016, .86, { axis: 'x', m: 'metal', n: 7 })); for (const x of [-.6, -.3]) k.at(x, .6, .245, () => box(k, .03, .06, .06, { b: .006 }))
    }))
    // what turns, a little to each side: the saddle with two cheeks, the inner plates, the hand wheels and the sight
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => {
      k.at(0, .74, -.03, () => k.loft([{ y: -.06, p: rect(.5, .42, .05) }, { y: .04, p: rect(.5, .42, .05) }, { y: .1, p: rect(.46, .32, .05) }], { m: 'main' })); k.mirror(() => { panel(k, [[.255, .76, .16], [.255, 1.08, .12], [.255, 1.25, .1], [.255, 1.25, -.03], [.255, 1.1, -.12], [.255, .76, -.22]], { out: [1, 0, 0], th: .05, hi: [1, 2] }); put(k, [.258, 1.17, .04], [1, 0, 0], () => k.lathe([[.06, 0], [.06, .02], [.04, .03], [0, .03]], { n: 14, m: 'metal' })) })
      k.mirror(s => {
        // they reach out before the inner edges of the large shields. The left one has a small round notch in its top for the telescope, the right one a deep slot for the direct sight
        const z = y => .37 - (y - .8) * .05, notch = s > 0 ? [[.27, 1.48], [.278, 1.43], [.3, 1.395], [.33, 1.395], [.352, 1.43], [.36, 1.48]] : [[.325, 1.48], [.325, 1.31], [.34, 1.28], [.37, 1.265], [.4, 1.28], [.415, 1.31], [.415, 1.48]]
        const P = [[.2, .68], [.2, 1.45], [.22, 1.48], ...notch, [.61, 1.48], [.64, 1.45], [.64, 1.18], [.615, 1.13], [.615, .84], [.6, .82], [.47, .82], [.47, .7], [.45, .68]], p = panel(k, P.map(([x, y]) => [x, y, z(y)]), { out: [0, 0, 1], th: .014, hi: [1, 2 + notch.length] })
        for (const [x, y] of [[.24, 1.4], [.57, 1.38], [.57, 1.0], [.44, 1.12], [.24, 1.1]]) rivets(k, [x, y, z(y) + .002], [x, y, z(y) + .002], 1, p.n, .017); beam(k, [.3, .8, .12], [.36, .92, .35], .05, .05); beam(k, [.31, 1.08, .1], [.42, 1.14, .34], .03, .06)
      })
      panel(k, [[.28, .9], [.28, .72], [.17, .54], [-.17, .54], [-.28, .72], [-.28, .9], [-.205, .9], [-.205, .78], [-.11, .61], [.11, .61], [.205, .78], [.205, .9]].map(([x, y]) => [x, y, .388]), { out: [0, 0, 1], th: .014, hi: [0] }); for (const s of [1, -1]) for (const [x, y] of [[.243, .87], [.243, .74]]) rivets(k, [s * x, y, .39], [s * x, y, .39], 1, [0, 0, 1], .015, 'metal')
      // the direct sight behind the slot at the right, on an arm of its own
      beam(k, [-.27, 1.2, .0], [-.37, 1.3, -.02], .04, .05); k.at(-.37, 1.37, -.12, () => { k.lathe([[0, 0], [.022, 0], [.026, .02], [.026, .22], [.036, .24], [.036, .33], [.03, .332]], { axis: 'z', n: 12, m: 'frame', hi: [4] }); k.at(0, 0, .328, () => k.lathe([[.03, 0], [0, .002]], { axis: 'z', n: 12, m: 'glass' })); k.at(0, -.04, .1, () => box(k, .045, .06, .08, { m: 'frame', b: .008 })) })
      // the gunner at the left: two hand wheels, the telescope with its head; the second elevating wheel at the right
      beam(k, [.27, .88, -.1], [.45, .92, -.3], .06, .07); put(k, [.47, .93, -.42], [.1, .25, -1], () => handWheel(k, .115, 'main')); pipe(k, [[.47, .92, -.42], [.44, .92, -.26]], .02, 'metal', 7); put(k, [-.4, 1.03, -.14], [-1, .15, -.35], () => handWheel(k, .12, 'main')); pipe(k, [[-.4, 1.03, -.14], [-.27, 1.0, -.08]], .022, 'metal', 7); pipe(k, [[.24, .84, -.16], [.27, .78, -.5]], .02, 'metal', 7); put(k, [.31, .77, -.56], [1, .1, -.25], () => handWheel(k, .12, 'main')); k.at(.24, .78, -.5, () => box(k, .1, .11, .13, { b: .015 }))
      beam(k, [.27, 1.16, .0], [.36, 1.26, -.12], .045, .06); k.at(.37, 1.36, -.14, () => { box(k, .09, .22, .1, { b: .012 }); k.at(0, .13, 0, () => k.lathe([[.045, -.03], [.045, .03], [.03, .04], [.03, .16], [.042, .17], [.042, .2], [0, .205]], { n: 12, m: 'frame', hi: [4] })); k.at(0, .29, .015, () => { box(k, .065, .075, .085, { m: 'frame', b: .01 }); k.at(0, .005, .045, () => k.lathe([[.024, 0], [0, .003]], { axis: 'z', n: 10, m: 'glass' })) }); k.at(0, .1, -.05, () => k.lathe([[0, -.09], [.024, -.09], [.02, -.02], [.02, 0]], { axis: 'z', n: 9, m: 'frame' })) })
    }))
    const e = rig.node(tur, T.map(x => x * M), [UP, 0, 0]); rig.add('turret', e, k => real(k, () => { howitzerCradle(k); for (const s of [1, -1]) k.at(s * .085, -.225, -.95, () => spring(k, .78)); k.at(0, -.21, -.15, () => box(k, .26, .13, .06, { b: .01 })); k.at(0, -.2, -.98, () => box(k, .26, .13, .05, { b: .01 })) }))
    let at; const g = rig.add('main', e, k => real(k, () => k.moving('recoil', [0, 0, 0], () => { at = howitzer(k) }))); rig.main = { ...g, mouth: [at.map(x => x * M)] }
    // it swings 23 degrees to each side, no more
    rig.tick.push(o => { tur.rotation.y = Math.max(-.4, Math.min(.4, o.aim ?? 0)) })
    return {}
  },
}
