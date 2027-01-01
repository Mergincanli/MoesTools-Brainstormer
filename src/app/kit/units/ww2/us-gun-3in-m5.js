// The American 3 inch anti-tank gun M5 on the carriage M6, with the shield whose wings are swept back like an arrow.
import { rect } from '../../shape.js'
import { M, beam, bent, box, handWheel, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'
import { words } from './us-jeep.js'

export const models = {}
const PI = Math.PI, OLIVE = { main: '#6d6b43', frame: '#3b3b31', trim: '#8f8258', panel: '#565538', metal: '#8a887a', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 20, ...o })
const cut = (k, p, t, o) => k.at(0, 0, 0, () => k.plate(p.map(([x, y]) => [x, -y]), t, { b: .006, low: true, ...o }), [PI / 2, 0, 0]) // an outline [x, y] as a plate that faces +Z, t thick
const around = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }

/** The wheel of this gun with a road tyre: a flat rim with twenty bolts, in it a raised dish with six half-moon hand holes at its edge, six nuts and a round cap. */
export const gunWheel = (k, r, w) => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'road', rim: .6 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame' })
  lx(k, [[q * .98, h * .62], [q * 1.03, h * .84], [q * .97, h * .88], [q * .94, h * .66], [q * .78, h * .64], [q * .765, h * .56], [q * .75, h * .64], [q * .7, h * .8], [q * .55, h * .9], [q * .45, h * .86], [q * .24, h * .86], [q * .23, h * .98], [q * .17, h * 1.06], [q * .09, h * 1.1], [0, h * 1.12]], { n: 32, hi: [1, 7] })
  k.one(() => around(6, a => k.at(h * .68, Math.cos(a) * q * .77, Math.sin(a) * q * .77, () => lx(k, [[1, 0], [0, .002]], { n: 10, m: 'ink' }), [a, 0, 0], [1, q * .075, q * .15]), PI / 6))
  k.one(() => around(20, a => k.at(h * .64, Math.cos(a) * q * .86, Math.sin(a) * q * .86, () => lx(k, [[.0095, 0], [.009, .013], [0, .015]], { n: 5, m: 'metal' }))))
  k.one(() => around(6, a => k.at(h * .84, Math.cos(a) * q * .38, Math.sin(a) * q * .38, () => lx(k, [[.016, 0], [.015, .022], [0, .025]], { n: 6, m: 'metal' }))))
}

/** One leg of the split trail of this carriage, in place for the left side: at = its hinge, l long, turned out by open, its middle y1 high at the end. A deep steel box that stays level, at its end the V of float and spade. eye: the end of the right leg, a block with the towing eye and a loop of cable. */
export function m6Trail(k, at, l, open, { y1 = .42, eye = false, name } = {}) {
  // along +Z to the back, +X on the outer side
  k.at(...at, () => {
    k.lathe([[0, -.15], [.075, -.15], [.075, .15], [.05, .17], [0, .17]], { n: 14, hi: [2] }); k.at(0, 0, .14, () => box(k, .17, .24, .3, { b: .012 })); k.at(0, 0, l / 2, () => k.loft([{ y: -l / 2 + .06, p: rect(.13, .22, .008) }, { y: l * .3, p: rect(.13, .2, .008) }, { y: l / 2 - .02, p: rect(.125, .15, .008) }], { m: 'main' }), [PI / 2, 0, 0])
    for (const s of [1, -1]) rivets(k, [s * .0655, .075, .4], [s * .063, .05, l - .5], 9, [s, 0, 0], .01)
    // the clamp on top that holds the cradle on the road, with its round socket on the inner side
    k.at(-.01, .115, l * .27, () => { box(k, .17, .03, .26, { b: .006 }); k.one(() => { for (const x of [.05, -.05]) for (const z of [.09, -.09]) k.at(x, .015, z, () => k.lathe([[.016, 0], [.014, .018], [0, .02]], { n: 6, m: 'metal' })) }); k.at(-.085, -.02, 0, () => { box(k, .05, .09, .16, { b: .01 }); k.at(-.09, 0, 0, () => lx(k, [[.026, .07], [.042, .07], [.045, 0], [.026, 0], [.022, .06]], { n: 12 })) }) })
    // the V at the end: a float plate that runs down to the edge of the spade, the blade behind it, gussets at the sides
    const f = [-.075, l - .52], g = [-y1 - .03, l - .14], t = [.03, l + .1], w = .23
    panel(k, [[.07, ...f], [w, ...g], [-w, ...g], [-.07, ...f]], { out: [0, -1, -1], th: .014 }); panel(k, [[w, ...g], [.11, ...t], [-.11, ...t], [-w, ...g]], { out: [0, .3, 1], th: .016, hi: [0] })
    for (const s of [1, -1]) panel(k, [[s * .066, -.07, l - .5], [s * .066, .03, l - .06], [s * .066, .03, l + .07], [s * .066, g[0] + .03, l - .14]], { out: [s, 0, 0], th: .012 }); k.at(0, -.01, l + .0, () => box(k, .2, .1, .18, { b: .01 }))
    for (const z of [.5, .78]) pipe(k, [[.064, .02, l * z], [.11, .03, l * z + .01], [.11, .03, l * z + .2], [.064, .02, l * z + .21]], .012, 'main', 6)
    if (eye) { // the box with the bar, its cable in two turns
      k.at(0, .035, l - .05, () => { box(k, .26, .23, .34, { b: .01 }); const on = k.piece; if (name) put(k, [.131, .03, .03], [1, 0, 0], () => words(k, name, .085, { on })); for (const s of [1, -1]) k.at(s * .08, .12, -.1, () => box(k, .05, .012, .12, { b: 0 })) })
      k.at(0, .02, l + .1, () => { lz(k, [[.05, 0], [.05, .05], [.03, .07], [.03, .36]], { m: 'main', n: 12 }); k.at(0, 0, .43, () => k.lathe([[.045, -.02], [.078, -.024], [.078, .024], [.045, .02], [.045, -.02]], { n: 18, m: 'metal' })) })
      for (const [d, y] of [[0, 0], [.03, -.03]]) pipe(k, [[-.14, -.05 + y, l - .1], [-.2, -.07 + y, l + .1], [-.13, -.09 + y, l + .24 + d], [0, -.1 + y, l + .28 + d], [.13, -.09 + y, l + .24 + d], [.2, -.07 + y, l + .1], [.14, -.05 + y, l - .1]], .012, 'frame', 6)
    } else { // the tube for the rammer on top, staffs along the outer side, a handle and the bolt of the lock
      k.at(0, .125, l * .56, () => { lz(k, [[0, 0], [.036, 0], [.036, .9], [.03, .91], [.03, .97], [0, .97]], { n: 12, m: 'main', hi: [1] }); k.one(() => { for (const z of [.12, .8]) k.at(0, -.015, z, () => box(k, .1, .05, .03, { m: 'metal', b: 0 })) }) })
      for (const y of [.035, -.03]) k.at(.085, y, l * .2, () => lz(k, [[0, 0], [.014, 0], [.014, l * .6], [0, l * .6]], { m: 'trim', n: 7 })); k.one(() => { for (const z of [.26, .5, .74]) k.at(.078, .0, l * z, () => box(k, .03, .12, .03, { m: 'metal', b: 0 })) })
      for (const z of [.17, .02]) k.at(0, .09, l - z, () => { k.lathe([[.035, 0], [.035, .03], [.02, .04], [.02, .09], [.032, .1], [.032, .12], [0, .125]], { n: 10 }) }); pipe(k, [[.05, .08, l - .36], [.05, .17, l - .36], [-.05, .17, l - .36], [-.05, .08, l - .36]], .011, 'metal', 6)
    }
  }, [Math.asin((at[1] - y1) / l), PI - open, 0], [-1, 1, 1])
}

// How deep the left wing lies at a point of it: swept back by 35 degrees and leaning back by 26.
const wing = (x, y) => .256 - .704 * (x - .18) - .592 * (y - 1.62), WN = [.518, .436, .736]
/** The shield of the carriage M6, which turns with the gun: two wings swept back like an arrow, in the left one a round hole for the sights, in the right one a hole with a lid on two hinges; below them the bent apron with a U cut out for the barrel; a bow that ties them over the barrel. */
export function arrowShield(k) {
  const P = [[.18, 1.62], [.95, 1.625], [1.0, 1.605], [1.025, 1.56], [1.055, 1.26], [1.045, 1.19], [.995, 1.16], [.86, 1.15], [.805, 1.11], [.78, 1.05], [.77, .95], [.72, .84], [.535, .72], [.17, .9]], at = (x, y, s, d = 0) => [s * (x + WN[0] * d), y + WN[1] * d, wing(x, y) + WN[2] * d]
  const round = (x, y, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = PI / 2 - i / n * PI * 2; return [x + Math.cos(t) * a * (1 + .1 * Math.sin(2 * t) ** 2), y + Math.sin(t) * b * (1 + .1 * Math.sin(2 * t) ** 2)] })
  k.mirror(s => {
    // the outline runs in to the hole from the top edge and back out again
    const H = s > 0 ? round(.465, 1.405, .092, .118) : round(.29, 1.42, .062, .135), e = H[0][0], Q = [P[0], [e - .0006, 1.62], ...[...H].reverse(), [e + .0006, 1.62], ...P.slice(1)]
    const n = [WN[0], WN[1], WN[2]]; panel(k, Q.map(([x, y]) => at(x, y, 1)), { out: n, th: .012 })
    // the strip along the top with its four bolts, five bolts along the apron
    beam(k, at(.22, 1.585, 1, .008), at(.95, 1.588, 1, .008), .035, .014, { up: n, b: 0 }); rivets(k, at(.26, 1.585, 1, .014), at(.92, 1.588, 1, .014), 4, n, .014, 'metal'); rivets(k, at(.2, .915, 1, .002), at(.515, .745, 1, .002), 5, n, .013)
    if (s < 0) { // the lid, swung open to the front
      const a = at(.37, 1.56, 1, .02), b = at(.38, 1.29, 1, .02), o = [.5, .2, .84], p = (q, r) => a.map((v, i) => v + (b[i] - v) * q + o[i] * r); panel(k, [p(-.12, 0), p(-.16, .07), p(-.08, .15), [0, 0, 0].map((_, i) => p(.2, .2)[i]), p(.62, .21), p(.95, .18), p(1.12, .1), p(1.1, 0)], { out: [1, 0, -.6], th: .012, hi: [1, 2, 3, 4] })
      for (const q of [.08, .92]) k.at(...p(q, 0), () => { box(k, .07, .05, .03, { b: .006 }); k.at(0, 0, .02, () => k.lathe([[.016, -.035], [.016, .035]], { n: 8, m: 'metal' })) })
    }
    // two tubes hold each wing up from behind
    for (const [a, b, r] of [[[.55, .91, -.33], at(.84, 1.34, 1, -.055), .03], [[.43, .91, -.13], at(.62, 1.13, 1, -.055), .026]]) { pipe(k, [a, b], r, 'main', 10); k.at(...a, () => box(k, .08, .05, .09, { b: .01 })); k.at(...b, () => box(k, .075, .08, .045, { b: .01 })) }
  })
  const g = (x, t) => [x, .9 - .311 * t, .69 - .273 * t], U = [[.165, .0], [.165, .34], [.14, .46], [.09, .54], [0, .57]].map(([x, t]) => g(x, t)), no = [0, -.66, .75]
  panel(k, [...U, ...U.slice(0, -1).reverse().map(([x, ...r]) => [-x, ...r]), [-.535, .72, .53], [-.52, .589, .417], [.52, .589, .417], [.535, .72, .53]], { out: no, th: .012, hi: [8, 9, 10] })
  pipe(k, [[.2, 1.58, .24], [.2, 1.64, .22], [.14, 1.72, .18], [0, 1.745, .17], [-.14, 1.72, .18], [-.2, 1.64, .22], [-.2, 1.58, .24]], .016, 'main', 7); for (const s of [1, -1]) k.at(s * .2, 1.6, .22, () => box(k, .05, .06, .035, { b: .006 }))
}

/** What points up and down with the gun but does not jump back, around the pivot of the cradle, along +Z: the trough behind, the long box under the barrel with its front block and bolt, and the arch that covers the breech end, with its two lips. The bore is at y = .22. */
export function m6Cradle(k) {
  k.at(0, -.03, -.37, () => box(k, .3, .02, .86, { b: .005 })); for (const s of [1, -1]) { k.at(s * .15, .035, -.37, () => box(k, .026, .13, .86, { b: .005 })); k.at(s * .147, .1, -.37, () => box(k, .07, .022, .86, { b: .005 })); k.at(s * .1, -.01, -.37, () => box(k, .02, .04, .84, { b: 0 })) } k.at(0, -.045, -.79, () => box(k, .34, .05, .04, { b: .008 })); k.at(-.27, -.05, -.78, () => lx(k, [[0, 0], [.034, 0], [.034, .06], [.022, .07], [.022, .47], [.034, .48], [.034, .54], [0, .54]], { n: 12 }))
  for (const s of [1, -1]) k.at(s * .164, .03, -.7, () => { box(k, .02, .13, .18, { b: .004 }); rivets(k, [s * .011, .03, -.06], [s * .011, .03, .06], 3, [s, 0, 0], .012, 'metal'); rivets(k, [s * .011, -.035, -.06], [s * .011, -.035, .06], 3, [s, 0, 0], .012, 'metal') })
  k.at(0, .045, .99, () => box(k, .27, .11, 1.9, { b: .012 })); for (const s of [1, -1]) k.at(s * .13, .108, 1.0, () => box(k, .05, .024, 1.84, { b: .004 }))
  k.at(0, .04, 1.9, () => { box(k, .29, .14, .11, { b: .018 }); lz(k, [[.026, .055], [.024, .075], [.014, .078], [.014, .095], [0, .097]], { n: 6, m: 'metal' }) })
  const arch = (w, top, n = 9) => { const c = top - w; return [[w, .07], ...Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * PI; return [Math.cos(a) * w, c + Math.sin(a) * w] }), [-w, .07]] }, o = arch(.17, .525)
  k.at(0, 0, 0, () => bent(k, o.map(([x, y]) => [x, y]), -.355, -.02, .012, { soft: true }), [0, PI / 2, 0]); k.at(0, 0, .345, () => cut(k, [...arch(.19, .545), ...arch(.157, .512).reverse()], .022)); k.at(0, 0, .025, () => cut(k, [...arch(.198, .552), ...arch(.157, .512).reverse()], .018)); k.at(0, .03, .18, () => box(k, .4, .09, .3, { b: .01 }))
  // the pivots, the plate that keeps the gunner clear of the breech
  for (const s of [1, -1]) k.at(s * .2, 0, 0, () => k.at(0, 0, 0, () => lx(k, [[0, 0], [.065, 0], [.065, .09], [.045, .1], [.03, .11], [0, .11]], { n: 18, hi: [2] }), [0, 0, 0], [s, 1, 1])); panel(k, [[.2, .1, -.62], [.2, .335, -.6], [.2, .35, -.55], [.2, .36, .0], [.2, .1, .0]], { out: [1, 0, 0], th: .01, hi: [1, 2] })
  return arch
}
/** The gun itself, what jumps back: barrel, breech with its loading bay open to the left, the recuperator above with two dark windows in its face, the two yokes on their feet. The bore is at y = .22. Returns its muzzle. */
export function threeInch(k) {
  k.at(0, .22, 0, () => {
    // z counts from the pivot
    lz(k, [[.098, -.15], [.112, -.145], [.112, -.05], [.1, -.035], [.096, .3], [.088, .42], [.085, 1.66], [.092, 1.665], [.092, 1.715], [.078, 1.725], [.071, 1.9], [.057, 3.5], [.06, 3.505], [.06, 3.545], [.056, 3.55], [.0381, 3.55]], { n: 22, hi: [1] }); lz(k, [[.0381, 3.55], [.036, 3.3], [0, 3.3]], { m: 'ink', n: 14 }); k.one(() => around(12, a => k.at(Math.sin(a) * .09, Math.cos(a) * .09, 1.69, () => box(k, .02, .012, .054, { m: 'frame', b: 0 }), [0, 0, -a])))
    // the breech: a square block, a round bay in its back that runs out to the left, the wedge with its slots and the lever at the right
    const w = .15, h = .126, c = .022, R = .062, x0 = -.03, bay = [[w, R], ...Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + i / 8 * PI; return [x0 + Math.cos(a) * R, Math.sin(a) * R] }), [w, -R]], O = [[w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h], [w, -h]]
    k.at(0, 0, -.235, () => k.loft([{ y: -.105, p: O.map(([x, y]) => [x, -y]) }, { y: .085, p: O.map(([x, y]) => [x, -y]) }], { m: 'main' }), [PI / 2, 0, 0]); panel(k, [...O.slice(0, 1), ...O.slice(1), ...[...bay].reverse()].map(([x, y]) => [x, y, -.46]), { out: [0, 0, -1], th: .122, from: [0, 0, 9] })
    k.at(0, 0, -.342, () => { lz(k, [[0, -.004], [.05, -.004], [.05, 0]], { m: 'metal', n: 16 }); lz(k, [[0, -.007], [.034, -.007]], { m: 'panel', n: 14 }) })
    const on = [-1, 0, 0]; for (const [y, z, a, b] of [[.045, -.2, .006, .1], [.0, -.25, .1, .006], [-.05, -.3, .006, .1], [.095, -.26, .006, .14]]) put(k, [-w - .001, y, z], on, () => k.quad([-b / 2, .002, -a / 2], [-b / 2, .002, a / 2], [b / 2, .002, a / 2], [b / 2, .002, -a / 2], [0, 1, 0]))
    k.at(-w - .012, .02, -.24, () => { lx(k, [[0, -.02], [.02, -.02], [.02, .014]], { n: 10, m: 'metal' }); beam(k, [-.016, 0, 0], [-.02, -.1, -.07], .016, .024, { m: 'metal' }) }); k.at(-.085, h, -.19, () => { k.lathe([[.026, 0], [.024, .02], [.012, .03], [.012, .045], [.021, .055], [.022, .1], [.014, .115], [0, .118]], { n: 10, m: 'metal' }) }); k.at(.07, h, -.37, () => k.lathe([[.016, 0], [.016, .014], [0, .018]], { n: 8, m: 'metal' }))
  })
  k.at(0, .41, 0, () => {
    lz(k, [[0, .08], [.046, .08], [.046, 1.5], [.05, 1.51], [.05, 1.56], [.055, 1.565], [.055, 1.63], [.052, 1.64], [.052, 1.81], [.048, 1.815], [0, 1.815]], { n: 20, hi: [3, 5, 8] })
    // the face: a light ring, two dark kidneys, a screw
    k.one(() => { for (const s of [1, -1]) k.at(s * .019, .004, 1.816, () => lz(k, [[1, 0], [0, .001]], { m: 'ink', n: 12 }), [0, 0, s * .25], [.011, .027, 1]); k.at(0, -.024, 1.816, () => lz(k, [[.008, 0], [0, .003]], { m: 'metal', n: 8 })); k.at(0, .018, 1.816, () => lz(k, [[.006, 0], [0, .006]], { m: 'metal', n: 6 })) })
  })
  const half = [[.15, .115], [.15, .16], [.118, .2], [.1, .29], [.066, .34], [.062, .42], [.045, .462], [0, .472]], yoke = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])]
  for (const [z, t] of [[.96, .05], [1.59, .075]]) { k.at(0, 0, z, () => cut(k, yoke, t)); for (const s of [1, -1]) k.at(s * .15, .1, z + (z > 1 ? .02 : .04), () => box(k, .035, .09, z > 1 ? .2 : .14, { b: .006 })) }
  for (const s of [1, -1]) k.at(s * .15, .125, 1.28, () => box(k, .024, .03, .5, { b: .004 }))
  return [0, .22, 3.55]
}
/** A coil spring along +Z from 0, l long, on a rod that runs on behind it in a tube. */
const spring = (k, l, r = .055, n = 12) => { lz(k, [[r * .45, -.3], [r * .6, -.3], [r * .6, 0], [r * .5, 0], [r * .5, l]], { n: 8, m: 'frame' }); k.one(() => { for (let i = 0; i < n; i++) k.at(0, 0, (i + .5) * l / n, () => lz(k, [[r * .78, -l / n * .42], [r * 1.05, 0], [r * .78, l / n * .42]], { n: 10 })) }) }

// M5 3 inch gun on carriage M6, 614th Tank Destroyer Battalion, September 1944: a very long smooth barrel with no brake, a round cylinder above it; two flat wings swept back like an arrow, one round hole beside the barrel; lorry wheels; an arch over the breech end; two level box trails, spread, the number 440 on the end of the right one.
models['us-gun-3in-m5-towed'] = {
  family: 'us-gun-3in-m5', real: true, paint: OLIVE,
  build(rig) {
    const PV = [0, .98, -.5], UP = -.04
    roll(rig, [[.9, 0, .51, .23]], gunWheel, { steer: 99 })
    rig.add('body', null, k => real(k, () => {
      // the axle, the lower carriage with the ears for the trails, the trails
      k.at(-.79, .51, 0, () => k.rod(.056, 1.58, { axis: 'x', m: 'main', n: 12 })); for (const s of [1, -1]) k.at(s * .76, .51, 0, () => lx(k, [[0, -.05], [.14, -.05], [.15, 0], [.14, .04], [0, .04]], { n: 18 })); k.at(0, .54, .0, () => box(k, .66, .22, .36, { b: .02 })); for (const s of [1, -1]) k.at(s * .37, .56, -.17, () => { for (const y of [.125, -.125]) k.at(0, y, .03, () => box(k, .2, .035, .26, { b: .008 })) }); k.at(0, .66, -.02, () => k.lathe([[.24, -.02], [.24, .03], [.2, .05], [0, .05]], { n: 22, hi: [1] }))
      k.at(0, .47, .2, () => box(k, 1.0, .12, .1, { b: .012 })); k.mirror(() => { beam(k, [.5, .48, .2], [.7, .5, .04], .08, .1); rivets(k, [.1, .47, .252], [.44, .47, .252], 4, [0, 0, 1], .013) })
      k.mirror(s => m6Trail(k, [.37, .56, -.18], 3.3, .42, { eye: s < 0, name: '440' }))
      // a bent mud plate between each wheel and its trail; the brake lever before each wheel
      k.mirror(() => { k.at(0, 0, 0, () => bent(k, [[-.24, .78], [-.36, .76], [-.47, .66], [-.53, .5], [-.55, .34]], .66, .78, .01, { soft: true })); beam(k, [.55, .6, -.28], [.72, .68, -.43], .05, .03); beam(k, [.68, .56, .18], [.7, .76, .36], .02, .035, { m: 'metal' }); k.at(.7, .78, .375, () => k.lathe([[.016, -.03], [.016, .05], [0, .055]], { n: 8, m: 'metal' })) })
    }))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => {
      // the upper carriage: a round foot, two cheeks that run back and up to the pivots, a shelf to each side that carries the shield
      k.at(0, .74, -.03, () => k.loft([{ y: -.06, p: rect(.52, .44, .05) }, { y: .05, p: rect(.52, .44, .05) }, { y: .1, p: rect(.48, .36, .05) }], { m: 'main' }))
      k.mirror(() => {
        panel(k, [[.235, .78, .17], [.235, .98, .12], [.235, 1.02, .02], [.235, 1.0, -.3], [.235, 1.06, -.46], [.235, 1.05, -.56], [.235, .95, -.59], [.235, .84, -.52], [.235, .78, -.26]], { out: [1, 0, 0], th: .04, hi: [1, 3, 4, 5] }); for (const [y, z, r] of [[.89, .03, .045], [.9, -.13, .05], [.9, -.3, .045]]) put(k, [.236, y, z], [1, 0, 0], () => k.lathe([[r, .002], [0, .003]], { m: 'ink', n: 14 }))
        panel(k, [[.24, .9, .08], [.5, .9, -.02], [.64, .9, -.26], [.64, .9, -.4], [.24, .9, -.42]], { out: [0, 1, 0], th: .018, hi: [0, 1, 2] }); panel(k, [[.25, .88, -.34], [.62, .88, -.34], [.5, .84, -.34], [.25, .74, -.34]], { out: [0, 0, -1], th: .014 })
        // the toothed bow that lifts the cradle
        k.one(() => { for (let i = 0; i < 9; i++) k.at(.2, .8 + i * .03, .1 + .0025 * (i - 4) ** 2 * -.5, () => box(k, .03, .018, .05, { m: 'metal', b: 0 })) })
      })
      arrowShield(k)
      // the gunner at the left: the wheel that turns the gun looks back at them, the one that lifts it stands at their right hand
      put(k, [.46, .9, -.44], [.1, .25, -1], () => handWheel(k, .115, 'main', 4)); pipe(k, [[.46, .9, -.44], [.44, .86, -.2], [.42, .76, .0]], .02, 'metal', 7); k.at(.43, .84, -.16, () => box(k, .1, .09, .14, { b: .015 })); put(k, [.31, .8, -.62], [1, .1, -.25], () => handWheel(k, .12, 'main', 4)); pipe(k, [[.31, .8, -.62], [.2, .82, -.56]], .02, 'metal', 7); k.at(.18, .82, -.52, () => box(k, .12, .1, .12, { b: .015 }))
      // the second lifting wheel at the right, its long shaft back to a round gear box
      put(k, [-.38, .99, -.24], [-1, .12, -.3], () => handWheel(k, .125, 'main', 4)); k.at(-.3, .98, -.22, () => box(k, .1, .1, .1, { b: .012 })); pipe(k, [[-.34, 1.02, .02], [-.3, .98, -.2], [-.25, .935, -.72]], .016, 'metal', 7); put(k, [-.21, .93, -.76], [-1, 0, 0], () => { k.lathe([[0, 0], [.055, 0], [.055, .05], [.045, .07], [.02, .075], [0, .075]], { n: 16, hi: [1, 2] }); k.one(() => around(6, a => k.at(Math.cos(a) * .036, .073, Math.sin(a) * .036, () => k.lathe([[.006, 0], [0, .005]], { n: 5, m: 'metal' })))) })
    }))
    const e = rig.node(tur, PV.map(x => x * M), [UP, 0, 0])
    rig.add('turret', e, k => real(k, () => {
      m6Cradle(k); for (const s of [1, -1]) k.at(s * .085, -.12, -.46, () => spring(k, .47)); k.at(0, -.1, -.48, () => box(k, .27, .12, .04, { b: .008 })); k.at(0, -.1, .03, () => box(k, .27, .14, .05, { b: .01 }))
      // sights on the left side of the arch: a drum with the tall periscope, in front of it the straight telescope that looks through the hole
      k.at(.2, .36, .19, () => { box(k, .06, .18, .22, { b: .012 }); k.at(.06, .04, .0, () => box(k, .1, .05, .16, { b: .01 })); k.at(.1, .1, -.1, () => { lz(k, [[0, -.055], [.03, -.055], [.05, -.045], [.055, -.03], [.055, .04], [.045, .05], [.045, .14], [0, .14]], { n: 18, hi: [2, 3] }); lz(k, [[.032, -.057], [0, -.059]], { m: 'panel', n: 14 }); k.at(-.01, .05, .0, () => { k.lathe([[.03, 0], [.03, .05], [.022, .06], [.022, .15], [.032, .16], [.032, .23], [.026, .24], [0, .24]], { n: 12, m: 'frame', hi: [4, 5] }); k.at(0, .2, .03, () => k.lathe([[.018, 0], [0, .006]], { axis: 'z', m: 'glass', n: 10 })) }); k.at(.07, .0, -.01, () => lx(k, [[.02, 0], [.022, .03], [0, .032]], { n: 10, m: 'metal' })) }) })
      k.at(.37, .42, -.16, () => { lz(k, [[0, 0], [.03, 0], [.034, .01], [.031, .03], [.033, .04], [.029, .06], [.031, .07], [.026, .09], [.022, .1], [.022, .52], [.028, .53], [.028, .62], [.022, .625]], { m: 'frame', n: 14, hi: [2, 10] }); k.at(0, 0, .622, () => lz(k, [[.022, 0], [0, .003]], { m: 'glass', n: 12 })) }); beam(k, [.22, .36, .22], [.37, .41, .22], .04, .04); beam(k, [.22, .36, .1], [.37, .41, .04], .03, .04)
      // the quadrant on the right side: a plate behind, a drum with its level, a cross shaft with a milled knob
      panel(k, [[-.19, .14, -.03], [-.19, .42, -.03], [-.19, .46, .03], [-.19, .46, .12], [-.19, .14, .12]], { out: [-1, 0, 0], th: .02, hi: [1, 2] }); put(k, [-.2, .33, .17], [-1, 0, 0], () => { k.lathe([[0, 0], [.05, 0], [.05, .06], [.042, .07], [0, .07]], { n: 18, hi: [1, 2] }); k.at(0, .072, .005, () => box(k, .06, .012, .03, { m: 'metal', b: .003 })); k.at(0, .03, -.08, () => k.lathe([[.014, -.02], [.026, -.02], [.026, .02], [0, .02]], { n: 10 })) }); k.at(-.215, .42, .0, () => lz(k, [[.012, 0], [.012, .27], [.026, .275], [.026, .32], [0, .32]], { n: 10 })); k.at(-.2, .45, -.01, () => { lx(k, [[.024, -.03], [.024, .0], [.014, 0]], { n: 12 }) })
    }))
    let at; const g = rig.add('main', e, k => real(k, () => k.moving('recoil', [0, 0, 0], () => { at = threeInch(k) }))); rig.main = { ...g, mouth: [at.map(x => x * M)] }
    // it swings 22 degrees to each side, no more
    rig.tick.push(o => { tur.rotation.y = Math.max(-.38, Math.min(.38, o.aim ?? 0)) })
    return {}
  },
}
