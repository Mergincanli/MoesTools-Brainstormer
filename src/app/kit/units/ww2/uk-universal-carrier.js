// The British Universal Carrier: a low open box on short tracks, with the gunner's jutting box at the front left.
import { rect } from '../../shape.js'
import { aerial, bedroll, gear, tool, wrapMark } from './armour.js'
import { M, beam, bent, box, brick, headlamp, kit, pack, painted, panel, pipe, put, real, rivets, seam, steeringWheel } from './rolling.js'
import { bridgeClass, serial } from './uk-cromwell.js'

export const models = {}
/** The brown the army painted its vehicles in from 1941 on, with khaki canvas; red is for the signs of the units. */
export const UK = { main: '#655d40', frame: '#3a372d', trim: '#94835a', panel: '#a2412f', metal: '#7d776b', rubber: '#312f2d', glow: '#f0b400', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const PI = Math.PI, X = .985, TAIL = -1.27
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }
/** A wheel's outline around the X axis. */
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 20, ...o })

// ---------------------------------------------------------------- what turns
/** The spoked road wheel with its thick tyre: you can look through between the six spokes. r in metres. tyre: false is the bare wheel in front. */
export function carrierWheel(k, r, { tyre = true, w = .075, n = 6 } = {}) {
  const h = w / 2, q = tyre ? r * .8 : r
  if (tyre) lx(k, [[q, -h], [r * .97, -h], [r, -h * .7], [r, h * .7], [r * .97, h], [q, h], [q, -h]], { m: 'rubber' })
  lx(k, [[q * .86, -h * .8], [q, -h * .8], [q, h * 1.06], [q * .86, h * 1.06], [q * .86, -h * .8]], { hi: [2] })
  k.one(() => ring(n, a => k.at(0, 0, 0, () => k.at(0, q * .56, 0, () => k.loft([{ y: -q * .34, p: rect(h * 1.5, r * .22) }, { y: q * .33, p: rect(h * 1.1, r * .13) }], { top: false })), [a, 0, 0])))
  lx(k, [[0, -h], [r * .24, -h], [r * .26, h], [r * .2, h * 1.7], [r * .14, h * 2.6], [0, h * 2.7]], { n: 12, hi: [2] })
}
/** The driven wheel behind: a toothed ring on a dish with the hub of a lorry's axle. */
const driven = (k, r) => {
  lx(k, [[0, -.05], [r * .95, -.05], [r * .95, .03], [r * .84, .035], [r * .76, -.005], [r * .5, .01], [r * .42, .06], [r * .3, .075], [r * .26, .15], [r * .16, .165], [0, .165]], { hi: [2] })
  k.one(() => ring(16, a => k.at(0, 0, 0, () => k.at(0, r * .98, 0, () => brick(k, .035, r * .13, r * .16, { m: 'metal' })), [a, 0, 0]))); k.one(() => ring(6, a => k.at(.072, Math.cos(a) * r * .36, Math.sin(a) * r * .36, () => lx(k, [[.014, 0], [0, .014]], { n: 5, m: 'metal' }))))
}
/** Two of its small links in one piece: each has a bar across that stands high. In units, as gear() wants it. */
export const carrierLink = (k, w, p) => { brick(k, w * .94, .045, p * 1.02, { m: 'metal', low: false }); for (const s of [1, -1]) { k.at(0, .035, s * p * .25, () => k.loft([{ y: -.02, p: rect(w, p * .26) }, { y: .035, p: rect(w * .92, p * .13) }], { m: 'metal' })) } k.at(0, -.05, 0, () => brick(k, w * .14, .07, p * .4, { m: 'metal', low: false })) }
/** A coil spring from a to b, r thick. */
export function coil(k, a, b, r = .042, n = 9) {
  const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); put(k, a, d, () => { k.lathe([[r * .5, 0], [r * .5, l]], { n: 6, m: 'frame' }); k.one(() => { for (let i = 0; i < n; i++) k.at(0, (i + .5) * l / n, 0, () => k.lathe([[r * .8, -l / n * .42], [r * 1.05, 0], [r * .8, l / n * .42]], { n: 8, m: 'metal' })) }); for (const y of [0, l]) k.at(0, y, 0, () => k.lathe([[0, -.018], [r * 1.12, -.018], [r * 1.12, .018], [0, .018]], { n: 8 })) }, Math.abs(d[2]) > .9 * l ? [0, 1, 0] : undefined)
}
/** The whole running gear: on each side a pair of wheels and a single one behind it, slanting springs, the drive behind and a bare spoked wheel in front. It stands on y = 0. */
export function carrierGear(rig, { node } = {}) {
  const R = .254, L = f => (k, q) => real(k, () => f(k, q / M)), at = v => v.map(x => x * M), Y = .326
  return gear(rig, {
    node, half: .8 * M, w: .25 * M, pitch: .089 * M, in: .03 * M, link: carrierLink, sag: .012,
    road: [{ at: at([.62, 0, -.78]), y: Y * M, r: R * M, look: L((k, r) => carrierWheel(k, r)) }],
    sprocket: { at: at([-1.37, .43]), r: .235 * M, look: L((k, r) => driven(k, r)) }, idler: { at: at([1.42, .57]), r: .235 * M, look: L((k, r) => carrierWheel(k, r, { tyre: false, w: .07 })) },
    rollers: { at: [at([.1, .735])], r: .085 * M, look: L((k, r) => { lx(k, [[0, -.05], [r, -.05], [r, .05], [r * .7, .05]], { m: 'rubber', n: 12 }); lx(k, [[r * .7, .045], [r * .4, .06], [0, .07]], { n: 10 }) }) },
    still: k => real(k, () => {
      for (const x of [.1, -.1]) {
        // the pair: a cast arm that rocks on a pin, one leg to each wheel, the spring from its head down to the front wheel
        beam(k, [x, .72, .1], [x, .42, .3], .045, .13); beam(k, [x, .66, .12], [x, Y, 0], .04, .085); beam(k, [x, .4, .3], [x, Y, .62], .04, .075); coil(k, [x * 1.35, .7, .15], [x * 1.35, .43, .6])
        // the single one: an arm from the hull, its spring almost level
        beam(k, [x, .7, -.36], [x, .4, -.52], .05, .12); beam(k, [x, .385, -.5], [x, Y, -.78], .04, .075); coil(k, [x * 1.35, .66, -.4], [x * 1.35, .46, -.8])
      }
      for (const [y, z, r] of [[.41, .3, .045], [.39, -.52, .038]]) k.at(-.19, y, z, () => { k.rod(r, .33, { axis: 'x', m: 'metal', n: 10 }); k.at(.33, 0, 0, () => lx(k, [[r * .5, 0], [0, .004]], { m: 'ink', n: 8 })) })
      for (const z of [.62, 0, -.78]) k.at(-.13, Y, z, () => k.rod(.03, .29, { axis: 'x', m: 'metal', n: 8 })); k.at(-.19, .57, 1.42, () => k.rod(.045, .16, { axis: 'x', n: 8 })); k.at(-.19, .43, -1.37, () => k.rod(.075, .16, { axis: 'x', n: 10 })); k.at(-.18, .735, .1, () => k.rod(.03, .16, { axis: 'x', n: 8 }))
    }),
  })
}

// ---------------------------------------------------------------- the hull
/** The hull of all of them, open above: the narrow tub between the tracks, the box that leans out over them, the driver's plate at the right and the gunner's box at the left with its window under a hood. Returns the ids of its plates for signs. */
export function carrierHull(k) {
  const ids = {}, nose = [1.74, .8], fold = [1.36, .915], foot = [.9, .985]
  // the tub: its sides, floor, nose and the sloping deck in front
  k.mirror(() => panel(k, [[.62, .8, 1.74], [.62, .44, 1.64], [.62, .42, TAIL], [.62, .86, TAIL], [.62, .985, .9], [.62, .915, 1.36]], { inner: 'frame' }))
  panel(k, [[.62, .43, 1.64], [-.62, .43, 1.64], [-.62, .42, TAIL], [.62, .42, TAIL]], { out: [0, -1, 0], m: 'frame', th: .02 })
  ids.nose = panel(k, [[.635, nose[1], 1.745], [-.635, nose[1], 1.745], [-.635, .44, 1.645], [.635, .44, 1.645]], { out: [0, 0, 1], hi: [0] }).id; for (const y of [.745, .49]) rivets(k, [.58, y, 1.746 - (.8 - y) * .278], [-.58, y, 1.746 - (.8 - y) * .278], 11, [0, -.2, 1], .012)
  panel(k, [[.635, .8, 1.745], [-.635, .8, 1.745], [-.635, fold[1], fold[0]], [.635, fold[1], fold[0]]], { out: [0, 1, .3], hi: [0] }); ids.deck = panel(k, [[.635, fold[1], fold[0]], [-.635, fold[1], fold[0]], [-.635, foot[1], foot[0]], [.635, foot[1], foot[0]]], { out: [0, 1, 0] }).id; rivets(k, [.58, .932, 1.31], [-.58, .932, 1.31], 9, [0, 1, .15], .011)
  k.at(0, .62, 1.7, () => { k.lathe([[.05, 0], [.05, .02], [.022, .03], [.022, .09], [.034, .095], [.03, .12], [0, .125]], { axis: 'z', m: 'metal', n: 10 }) }); for (const s of [1, -1]) k.at(s * .56, .8, 1.77, () => { k.lathe([[.075, -.014], [.075, .014], [.03, .014], [.03, -.014], [.075, -.014]], { n: 12, hi: [1] }); k.at(0, 0, -.1, () => box(k, .12, .028, .16, { b: .005 })) }, [.1, 0, 0])
  k.mirror(s => {
    // the fender in front: a round lip that falls away behind, with a skirt outside
    const line = [[1.83, .8], [1.8, .9], [1.7, .975], [1.54, 1.012], [1.3, 1.015], [.9, .985], [.88, .983], [.3, .925]]
    bent(k, line, .6, 1.012, .016, { soft: true, wide: line.map(([z]) => [z < .89 ? X : .6, 1.012]) }); panel(k, [[1.015, .925, .3], [1.015, .985, .9], [1.015, 1.015, 1.3], [1.015, 1.012, 1.54], [1.015, .975, 1.7], [1.015, .9, 1.8], [1.015, .8, 1.83], [1.015, .73, 1.66], [1.015, .72, 1.15], [1.015, .83, .42]], { out: [1, 0, 0], th: .012 }); ids[s > 0 ? 'fender1' : 'fender2'] = k.piece; panel(k, [[.622, .8, 1.83], [.622, .9, 1.8], [.622, .975, 1.7], [.622, 1.0, 1.54], [.622, 1.003, 1.3], [.622, .98, .91], [.622, .91, 1.36], [.622, .79, 1.74]], { out: [-1, 0, 0], th: .012 }); rivets(k, [1.016, .955, .9], [1.016, .975, 1.5], 5, [1, 0, 0], .01)
    // the side: high behind, a step lower in front; the ledge over the track; the skirting behind
    const wall = panel(k, [[X, 1.46, .28], [X, .9, .28], [X, .85, TAIL], [X, 1.46, TAIL]], { hi: [3], th: .016 }); ids[s > 0 ? 'left' : 'right'] = wall.id; panel(k, [[X, 1.35, .9], [X, .95, .9], [X, .9, .28], [X, 1.35, .28]], { hi: [3], th: .016 }); ids[s > 0 ? 'left2' : 'right2'] = k.piece
    rivets(k, [X, .885, TAIL + .06], [X, .93, .22], 13, [1, 0, 0], .012); rivets(k, [X, 1.42, TAIL + .06], [X, 1.42, .22], 7, [1, 0, 0], .012); rivets(k, [X, 1.36, .24], [X, 1.0, .24], 4, [1, 0, 0], .012); rivets(k, [X, 1.3, .33], [X, .99, .33], 4, [1, 0, 0], .012); rivets(k, [X, 1.3, .86], [X, 1.02, .86], 4, [1, 0, 0], .012)
    panel(k, [[X, .985, .9], [X, .9, .28], [X, .85, TAIL], [.6, .85, TAIL], [.6, .9, .28], [.6, .985, .9]], { out: [0, -1, 0], th: .012, m: 'frame', inner: 'main' })
    beam(k, [X - .03, 1.455, .27], [X - .03, 1.455, TAIL], .05, .02)
    // behind: the shelf, a locker on it, the flap over the drive
    k.at(.66, .845, -1.45, () => box(k, .68, .016, .36, { b: 0 })); panel(k, [[1.0, .85, -1.62], [.32, .85, -1.62], [.32, .7, -1.8], [1.0, .7, -1.8]], { out: [0, 1, -1], th: .014, hi: [0] }); k.at(.68, .95, -1.45, () => { box(k, .5, .19, .28, { b: .012 }); k.at(0, .055, -.142, () => brick(k, .48, .008, .006, { m: 'ink' })); k.one(() => { for (const x of [-.15, .15]) k.at(x, .05, -.146, () => brick(k, .035, .07, .014, { m: 'metal' })) }) })
    k.at(.86, .92, -1.63, () => box(k, .07, .06, .03, { m: 'panel', b: .008 }))
  })
  // the back
  ids.back = panel(k, [[X, 1.46, TAIL], [X, .85, TAIL], [.62, .85, TAIL], [.62, .42, TAIL], [-.62, .42, TAIL], [-.62, .85, TAIL], [-X, .85, TAIL], [-X, 1.46, TAIL]], { out: [0, 0, -1], hi: [7], th: .016 }).id; rivets(k, [.92, 1.42, TAIL], [-.92, 1.42, TAIL], 11, [0, 0, -1], .012); k.at(0, .56, TAIL - .03, () => { box(k, .3, .12, .06, { m: 'frame', b: .012 }); pipe(k, [[0, 0, -.03], [0, -.03, -.11], [0, .03, -.14], [0, .06, -.1]], .018, 'metal') })
  // the driver's plate at the right
  ids.front = panel(k, [[.06, 1.35, .9], [.06, .97, .9], [-X, .97, .9], [-X, 1.35, .9]], { out: [0, 0, 1], hi: [3], th: .016 }).id; rivets(k, [.0, 1.31, .9], [-.93, 1.31, .9], 8, [0, 0, 1], .012); rivets(k, [-X + .04, 1.25, .9], [-X + .04, 1.03, .9], 3, [0, 0, 1], .012)
  k.at(-.33, 1.215, .912, () => { k.at(0, 0, 0, () => k.plate([[-.13, -.045], [-.09, .045], [.09, .045], [.13, -.045]].map(([x, z]) => [x, -z]), .018, { b: .004 }), [PI / 2, 0, 0]); k.at(0, -.012, .02, () => brick(k, .15, .012, .004, { m: 'ink' })) }); k.at(-.33, 1.07, .935, () => box(k, .25, .1, .05, { b: .01 }))
  // on the right fender the can of water in its frame, on the left one the lamp between its two rods
  k.at(-.855, 1.0, 1.02, () => { k.at(0, .165, 0, () => box(k, .22, .28, .16, { b: .01 })); k.at(.05, .31, 0, () => k.lathe([[.026, 0], [.026, .025], [0, .027]], { n: 8, m: 'metal' })); pipe(k, [[-.08, .3, 0], [-.07, .34, 0], [-.01, .34, 0], [0, .3, 0]], .01, 'metal', 5); k.at(0, .02, 0, () => box(k, .27, .03, .2, { b: .004 })); for (const x of [.12, -.12]) for (const z of [.088, -.088]) k.at(x, .16, z, () => brick(k, .025, .3, .012)); for (const y of [.12, .24]) k.at(0, y, .09, () => brick(k, .25, .02, .012)) })
  k.at(.862, 1.15, 1.23, () => { headlamp(k, .1, { foot: .045 }); for (const s of [1, -1]) pipe(k, [[s * .135, -.15, -.02], [s * .135, .04, -.02]], .012, 'main', 5) })
  // the gunner's box: a plate that turns out on each side, the front with its window, the hood above it. It rises to the front
  const A = [.06, .9], B = [.35, 1.25], C = [.76, 1.25], D = [X, .9], low = .93, W = [.475, .635], win = [1.09, 1.33], top = 1.57
  const inner = panel(k, [[A[0], 1.35, A[1]], [A[0], low, A[1]], [B[0], low, B[1]], [B[0], top, B[1]]], { from: [.55, 1.2, .9], hi: [3], th: .016 }), outer = panel(k, [[D[0], 1.35, D[1]], [D[0], low, D[1]], [C[0], low, C[1]], [C[0], top, C[1]]], { from: [.55, 1.2, .9], hi: [3], th: .016 }); ids.inner = inner.id
  k.one(() => { const f = (x0, x1, y0, y1) => panel(k, [[x0, y1, 1.25], [x1, y1, 1.25], [x1, y0, 1.25], [x0, y0, 1.25]], { out: [0, 0, 1], th: .016 }); f(B[0], W[0], low, top); f(W[1], C[0], low, top); f(W[0], W[1], win[1], top); f(W[0], W[1], low, win[0]) })
  k.at((B[0] + C[0]) / 2, top, 1.245, () => box(k, C[0] - B[0], .016, .03, { b: .004 })); for (const x of [B[0] + .045, C[0] - .045]) rivets(k, [x, 1.5, 1.25], [x, 1.0, 1.25], 5, [0, 0, 1], .012)
  const h0 = W[0] - .06, h1 = W[1] + .06; panel(k, [[h0, 1.565, 1.27], [h1, 1.565, 1.27], [h1, 1.33, 1.375], [h0, 1.33, 1.375]], { out: [0, .4, 1], th: .014, hi: [2] }); for (const x of [h0 + .007, h1 - .007]) panel(k, [[x, 1.56, 1.265], [x, 1.33, 1.37], [x, 1.33, 1.25], [x, 1.56, 1.25]], { out: [x > .55 ? 1 : -1, 0, 0], th: .014 })
  put(k, [.215, 1.26, 1.087], inner.n, () => { k.at(0, .01, 0, () => box(k, .2, .02, .075, { b: .005 })); k.at(0, .022, -.004, () => brick(k, .14, .004, .014, { m: 'ink' })) }); for (const t of [.12, .88]) rivets(k, [A[0] + (B[0] - A[0]) * t, 1.32 + t * .18, A[1] + (B[1] - A[1]) * t], [A[0] + (B[0] - A[0]) * t, 1.02, A[1] + (B[1] - A[1]) * t], 4, inner.n, .012)
  put(k, [.872, 1.3, 1.075], outer.n, () => { k.at(0, .01, 0, () => box(k, .2, .02, .075, { b: .005 })); k.at(0, .022, -.004, () => brick(k, .14, .004, .014, { m: 'ink' })) }); for (const t of [.12, .88]) rivets(k, [D[0] + (C[0] - D[0]) * t, 1.32 + t * .18, D[1] + (C[1] - D[1]) * t], [D[0] + (C[0] - D[0]) * t, 1.05, D[1] + (C[1] - D[1]) * t], 4, outer.n, .012)
  return ids
}
/** What you see from above: two seats and the wheel in front, the wall behind them with the radiator, the engine under its cover in the middle, a deep well on each side of it. */
export function carrierInside(k) {
  k.at(0, .45, .55, () => box(k, 1.22, .02, 1.3, { m: 'frame', b: 0 })); k.at(-.42, 1.18, .62, () => steeringWheel(k, .17, { tilt: .75, column: .45 })); for (const x of [.405, -.405]) k.at(x, 0, .34, () => { k.at(0, .56, 0, () => box(k, .36, .2, .34, { m: 'frame', b: 0 })); k.at(0, .69, 0, () => box(k, .38, .08, .36, { m: 'trim', b: .025 })); k.at(0, .94, -.17, () => box(k, .38, .36, .07, { m: 'trim', b: .025 })) })
  for (const x of [-.12, -.04]) pipe(k, [[x, .46, .7], [x + .02, .95, .62]], .012, 'metal', 5); k.at(-.6, 1.13, .86, () => box(k, .3, .14, .05, { m: 'frame', b: .01 }))
  // the wall and the radiator in it
  panel(k, [[X - .02, 1.42, .17], [X - .02, .88, .17], [.6, .88, .17], [.6, .45, .17], [-.6, .45, .17], [-.6, .88, .17], [-X + .02, .88, .17], [-X + .02, 1.42, .17]], { out: [0, 0, 1], hi: [7], th: .02 }); k.at(0, 1.12, .185, () => { box(k, .5, .46, .02, { m: 'frame', b: 0 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, -.18 + i * .072, .016, () => brick(k, .46, .02, .014, { m: 'metal' })) }) })
  // the engine cover: two sloping flaps on a box, hinges, handles, the cap of the radiator
  k.at(0, 0, -.53, () => { k.loft([{ y: .45, p: rect(.6, 1.3) }, { y: 1.3, p: rect(.6, 1.3) }, { y: 1.42, p: rect(.36, 1.28) }]); k.one(() => { for (const s of [1, -1]) for (const z of [-.45, 0, .45]) k.at(s * .19, 1.42, z, () => brick(k, .05, .025, .11)) }); for (const s of [1, -1]) for (const z of [-.3, .3]) put(k, [s * .245, 1.36, z], [s * .8, .6, 0], () => pipe(k, [[0, 0, -.06], [0, .035, -.05], [0, .035, .05], [0, 0, .06]], .009, 'metal', 5)); for (const s of [1, -1]) { seam(k, [s * .3, 1.29, .63], [s * .3, 1.29, -.63], [s, 0, 0]); k.one(() => { for (let i = 0; i < 5; i++) k.at(s * .302, 1.12, -.4 + i * .06, () => brick(k, .008, .2, .022, { m: 'ink' })) }) } }); k.at(0, 1.42, .05, () => k.lathe([[.05, 0], [.05, .03], [.035, .045], [0, .045]], { n: 10, m: 'metal' }))
  for (const s of [1, -1]) k.at(s * .46, .48, -.53, () => box(k, .32, .02, 1.4, { m: 'frame', b: 0 }))
}

// ---------------------------------------------------------------- guns, around the pin that holds them, along +Z
/** The Bren: a slim barrel with a flash cone and a carrying handle, the curved magazine on top, legs folded below, a wooden butt. Returns its muzzle. */
export function bren(k, { legs = true } = {}) {
  k.at(0, 0, -.1, () => box(k, .045, .085, .34, { m: 'frame', b: .008 })); k.at(0, .03, .1, () => box(k, .04, .05, .1, { m: 'frame', b: .006 })); k.lathe([[0, .1], [.02, .1], [.017, .2], [.015, .5], [.015, .56], [.028, .64], [.02, .641], [0, .641]], { axis: 'z', m: 'frame', n: 9, hi: [4] }); k.at(0, -.03, .24, () => k.rod(.011, .36, { axis: 'z', m: 'frame', n: 6 }))
  k.at(0, .05, -.04, () => k.loft([{ y: 0, p: rect(.03, .075) }, { y: .08, p: rect(.03, .075).map(([x, z]) => [x, z + .012]) }, { y: .15, p: rect(.03, .075).map(([x, z]) => [x, z + .035]) }, { y: .2, p: rect(.03, .072).map(([x, z]) => [x, z + .06]) }], { m: 'frame' })); k.at(.035, .04, .19, () => k.at(0, 0, 0, () => k.rod(.014, .12, { m: 'trim', n: 6, axis: 'z' }), [0, .3, 0])); k.at(0, .055, .53, () => brick(k, .012, .045, .02, { m: 'frame' }))
  k.at(0, -.03, -.27, () => k.loft([{ y: -.2, p: rect(.04, .12, .01).map(([x, z]) => [x, z + .02]) }, { y: -.17, p: rect(.045, .13, .01).map(([x, z]) => [x, z + .02]) }, { y: -.02, p: rect(.045, .07, .01) }, { y: .02, p: rect(.045, .07, .01) }], { m: 'trim' }), [PI / 2, 0, 0]); k.at(0, -.1, -.17, () => box(k, .03, .1, .045, { m: 'trim', b: .008 }), [.3, 0, 0])
  if (legs) for (const s of [1, -1]) pipe(k, [[s * .012, -.02, .5], [s * .03, -.05, .3], [s * .035, -.055, .2]], .009, 'metal', 5)
  return { mouth: [[0, 0, .64]] }
}
/** The Vickers: a fat water jacket with its muzzle cup, a square receiver, two grips behind, the belt from a box at its right (feed: false leaves the belt out). Returns its muzzle. */
export function vickers(k, { feed = true } = {}) {
  k.lathe([[0, .06], [.05, .06], [.056, .075], [.056, .1], [.05, .11], [.05, .66], [.056, .67], [.056, .7], [.046, .71], [.024, .72], [.024, .76], [.034, .79], [.034, .82], [.014, .82]], { axis: 'z', n: 14, hi: [2, 6] }); k.at(0, .055, .16, () => k.lathe([[.014, 0], [.014, .02], [0, .022]], { n: 7, m: 'metal' })); k.at(0, -.055, .64, () => k.lathe([[0, -.03], [.013, -.03], [.013, 0]], { n: 7, m: 'metal' }))
  k.at(0, .0, -.12, () => box(k, .075, .15, .36, { m: 'frame', b: .01 })); k.at(0, .085, -.12, () => box(k, .066, .02, .34, { m: 'frame', b: 0 })); k.at(0, .11, -.1, () => brick(k, .02, .06, .02, { m: 'metal' })); k.at(0, .02, -.33, () => { box(k, .14, .035, .03, { m: 'metal', b: .006 }); for (const s of [1, -1]) k.at(s * .055, .0, -.05, () => k.rod(.015, .12, { axis: 'y', m: 'trim', n: 7 })) })
  if (feed) k.one(() => { for (let i = 0; i < 9; i++) k.at(-.05 - i * .017, .03 - i * i * .0032, .0, () => brick(k, .013, .02, .075, { m: 'metal' })) })
  return { mouth: [[0, 0, .82]] }
}
/** The long wooden or steel box for a belt of the Vickers, with its strap: it stands on y = 0. */
export const beltBox = (k, m = 'main') => { k.at(0, .105, 0, () => box(k, .13, .21, .3, { m, b: .01 })); k.at(0, .175, 0, () => brick(k, .136, .012, .306, { m: 'ink' })); k.at(0, .215, 0, () => brick(k, .035, .014, .2, { m: 'trim' })); k.at(0, .12, .152, () => brick(k, .03, .07, .01, { m: 'metal' })) }
/** The tripod of the Vickers folded for the road, along Z. */
export const tripod = k => { for (const s of [1, -1]) pipe(k, [[s * .03, .05, .1], [s * .07, .04, .62]], .024, 'main', 7); pipe(k, [[0, .05, .06], [0, .03, -.5]], .026, 'main', 7); k.at(0, .06, .06, () => { k.lathe([[0, -.05], [.075, -.05], [.075, .03], [.05, .05], [.05, .12], [0, .12]], { n: 12, hi: [2] }); k.at(0, .13, 0, () => box(k, .1, .05, .09, { b: .01 })) }); for (const [x, z] of [[.07, .63], [-.07, .63], [0, -.52]]) k.at(x, .035, z, () => box(k, .07, .02, .08, { m: 'metal', b: .005 })) }

const sign = (k, at, n, w, h, m, text, th = .1) => put(k, at, n, () => { k.at(0, -.012, 0, () => brick(k, w, .036, h, { m, low: false })); k.at(0, .006, 0, () => serial(k, text, th, { on: k.piece })) })
/** The hull, what is in it, its number and the sign of its unit. */
function common(k, { number, sq, ground = 'panel' }) {
  const q = carrierHull(k); carrierInside(k); for (const [s, id] of [[1, q.left2], [-1, q.right2]]) put(k, [s * X, 1.16, .59], [s, 0, 0], () => serial(k, number, .1, { on: id })); sign(k, [-.82, .92, 1.804], [0, .62, .785], .24, .17, ground, sq); put(k, [-.4, .62, 1.7], [0, -.27, 1], () => bridgeClass(k, '5', .085, { on: q.nose }))
  return q
}
const colours = { family: 'uk-universal-carrier', real: true, paint: UK }

// Bren carrier: knee-high open box on two short tracks, the gunner's tall box with its window at the front left, the driver's low plate beside it; the one lamp on the left, a can of water on the right; a slim light machine gun with its curved magazine looks out of the window. Blankets, packs and a tool or two hang on it.
models['uk-carrier-universal-bren'] = {
  ...colours,
  build(rig) {
    const P = [.555, 1.2, 1.2]; carrierGear(rig)
    rig.add('body', null, k => real(k, () => {
      const q = common(k, { number: 'T58643', sq: '57' })
      for (const [s, id] of [[1, q.left], [-1, q.right]]) kit(k, [s * X, 1.17, -.24], [s, 0, 0], () => painted(k, id, () => wrapMark(k, 'uk', .18 * M)))
      // the crew's things: a rolled sheet on the front deck, blankets, packs and boxes in the wells, more packs hung over the sides, the tube for smoke bombs, the aerial of the wireless
      kit(k, [-.32, .93, 1.22], [0, 1, .12], () => bedroll(k, 1.0, .16)); k.at(.47, .86, -.78, () => pack(k, .3, .34, .42)); k.at(.46, .49, -.2, () => box(k, .28, .56, .4, { b: .014 })); k.at(-.46, .49, -.35, () => box(k, .28, .6, .5, { b: .014 })); k.at(-.77, .86, -.95, () => pack(k, .34, .36, .46)); k.at(.78, .86, -.25, () => { box(k, .3, .5, .55, { b: .012 }) }); kit(k, [.04, 1.43, -.9], [0, 1, 0], () => bedroll(k, .95, .16))
      for (const z of [-.62, -.98]) k.at(-X - .06, 1.05, z, () => pack(k, .3, .32, .09), [0, -PI / 2, 0]); k.at(X + .06, 1.12, -1.03, () => pack(k, .3, .3, .09), [0, PI / 2, 0]); kit(k, [X + .01, .98, -.7], [1, 0, 0], () => tool(k, 'shovel', .7), [0, 0, 1])
      // the smoke tube, nearly upright, on the outer edge of the gunner's box
      k.at(.8, 1.4, 1.235, () => { k.at(0, .02, .02, () => box(k, .07, .2, .05, { b: .008 })); k.at(0, .03, .085, () => { k.lathe([[0, -.13], [.03, -.13], [.03, -.06], [.052, -.03], [.052, .16], [.062, .175], [.062, .2], [.05, .2]], { m: 'main', n: 12, hi: [5] }); k.lathe([[.05, .195], [0, .19]], { m: 'ink', n: 10 }) }, [.16, 0, 0]) })
      k.at(-X - .02, 1.33, TAIL + .1, () => box(k, .05, .14, .1, { b: .01 })); kit(k, [-X - .04, 1.4, TAIL + .1], [0, 1, 0], () => aerial(k, 1.9, { r: .022 }))
    }))
    const g = rig.node(null, P.map(x => x * M)); rig.main = { ...rig.add('main', g, k => real(k, () => bren(k))), mouth: [[0, 0, .64 * M]] }
    return {}
  },
}

/** The low stand for a Vickers on the engine cover, y = 0 on the cover: a plate on four feet, the round post, a rest for the shoulder bar behind it. Its pin is at PIN metres. */
const PIN = .37
const stand = k => {
  k.at(0, .085, 0, () => box(k, .22, .018, .2, { b: .004 })); k.one(() => { for (const x of [.1, -.1]) for (const z of [.08, -.08]) { k.at(x, .04, z, () => brick(k, .026, .08, .035)); k.at(x * 1.16, .008, z, () => brick(k, .05, .016, .04, { m: 'metal' })) } })
  k.lathe([[.078, .094], [.078, .112], [.046, .118], [.042, .27], [.05, .275], [.05, .295], [0, .295]], { n: 12, hi: [1, 5] }); for (const s of [1, -1]) pipe(k, [[s * .055, 0, -.5], [s * .012, .13, -.5]], .012, 'main', 6); k.at(0, .135, -.5, () => brick(k, .06, .02, .035))
}
/** What moves with the gun on that stand, around its pin: the canvas sleeve on the water jacket, the cradle, the bar back to the gunner's shoulder, the open tray for the belt at the right, the water hose. */
const shoulderGear = k => {
  k.lathe([[.05, .135], [.058, .14], [.059, .63], [.05, .635]], { axis: 'z', m: 'trim', n: 14, hi: [1] }); k.at(0, 0, .39, () => k.lathe([[.0595, -.012], [.061, -.012], [.061, .012], [.0595, .012]], { axis: 'z', m: 'frame', n: 14 }))
  k.at(0, -.095, -.02, () => box(k, .06, .05, .2, { m: 'metal', b: .008 })); for (const s of [1, -1]) k.at(s * .046, -.05, 0, () => k.rod(.02, .02, { axis: 'x', m: 'metal', n: 8 }))
  pipe(k, [[0, -.1, -.08], [0, -.135, -.3], [0, -.155, -.56], [0, -.15, -.66]], .017, 'main', 7); pipe(k, [[.1, -.2, -.73], [.075, -.155, -.675], [0, -.14, -.655], [-.075, -.155, -.675], [-.1, -.2, -.73]], .022, 'trim', 7)
  k.at(-.07, -.05, -.02, () => {
    k.at(-.17, 0, 0, () => box(k, .32, .01, .17, { b: 0 })); for (const z of [.085, -.085]) k.at(-.17, .028, z, () => box(k, .32, .06, .01, { b: 0 })); k.at(-.332, .06, 0, () => box(k, .01, .13, .18, { b: 0 }))
    k.one(() => { for (let i = 0; i < 15; i++) k.at(-.04 - i * .019, .026 + (i % 2) * .012, 0, () => brick(k, .014, .03, .125, { m: i % 3 ? 'metal' : 'trim' })) })
  }, [0, 0, -.42]); k.one(() => { for (let i = 0; i < 4; i++) k.at(-.045 - i * .016, .025 - i * i * .004, 0, () => brick(k, .013, .02, .1, { m: 'metal' })) })
  pipe(k, [[0, -.08, .63], [.015, -.13, .6], [.03, -.19, .4], [.03, -.185, .2], [.01, -.14, .06]], .014, 'rubber', 6)
}

// The same carrier for the machine-gun battalions: a Vickers with its fat water jacket, a pale canvas sleeve on it, stands high in the middle, on a low post on the engine cover, and turns all round; the gunner's window in front is empty. Tins of belts fill the shelves behind, the folded tripod lies on the left ones, a spare wheel and a rolled sheet lie on the front deck.
models['uk-carrier-universal-vickers'] = {
  ...colours,
  build(rig) {
    const Z = -.24, P = [0, 1.42 + PIN, Z]; carrierGear(rig)
    rig.add('body', null, k => real(k, () => {
      common(k, { number: 'T27916', sq: '64', ground: 'ink' }); k.at(0, 1.42, Z, () => stand(k))
      // two rows of belt tins in a frame at the back of each shelf, a seat with packs and blankets in each well
      for (const s of [1, -1]) {
        for (let i = 0; i < 5; i++) k.at(s * .79, 1.095, -1.17 + i * .145, () => beltBox(k), [0, PI / 2, 0]); k.at(s * .79, .975, -.88, () => box(k, .3, .21, .71, { b: 0 }))
        k.one(() => { for (const y of [.98, 1.2]) k.at(s * .625, y, -.88, () => brick(k, .012, .03, .74)); for (const z of [-1.24, -.88, -.52]) k.at(s * .625, 1.04, z, () => brick(k, .014, .36, .025)) })
        k.at(s * .455, .62, -.86, () => box(k, .29, .3, .66, { m: 'frame', b: .01 })); k.at(s * .455, .79, -.62, () => box(k, .28, .06, .3, { m: 'trim', b: .02 })); k.at(s * .455, .77, -1.05, () => pack(k, .29, .34, .32)); kit(k, [s * .455, 1.13, -1.05], [0, 1, 0], () => bedroll(k, .5, .13))
      }
      k.at(.79, 1.325, -.55, () => tripod(k)); k.at(.79, .93, -.16, () => box(k, .3, .16, .4, { b: .012 })); k.at(.79, 1.02, -.16, () => brick(k, .05, .015, .41, { m: 'trim' }))
      // the can that takes up the steam, its hose from under the post
      k.at(-.79, .87, -.12, () => { k.at(0, .13, 0, () => box(k, .26, .26, .16, { b: .016 })); for (const s of [1, -1]) k.at(0, .13, s * .082, () => { for (const a of [.8, -.8]) k.at(0, 0, 0, () => brick(k, .32, .014, .008), [0, 0, a]) }); k.at(.08, .26, 0, () => k.lathe([[.032, 0], [.032, .03], [0, .032]], { n: 9, m: 'metal' })); pipe(k, [[-.09, .26, 0], [-.08, .31, 0], [.0, .31, 0], [.01, .26, 0]], .01, 'metal', 5) })
      pipe(k, [[0, 1.49, Z], [-.1, 1.455, Z + .02], [-.22, 1.42, Z + .05], [-.36, 1.3, Z + .08], [-.52, 1.24, Z + .1], [-.66, 1.26, Z + .12], [-.71, 1.17, Z + .12]], .015, 'rubber', 6)
      // in front: the spare wheel, the rolled sheet with a shovel on it; behind: a bin with the net on top
      put(k, [-.33, 1.0, 1.15], [0, .9, .4], () => k.at(0, .045, 0, () => carrierWheel(k, .25), [0, 0, PI / 2])); kit(k, [0, .885, 1.52], [0, 1, .28], () => bedroll(k, 1.85, .165)); kit(k, [-.12, 1.06, 1.585], [0, 1, .5], () => tool(k, 'shovel', 1.0), [1, 0, 0])
      k.at(0, 1.0, -1.42, () => { box(k, .58, .3, .27, { b: .012 }); k.at(0, .1, 0, () => brick(k, .586, .01, .276, { m: 'ink' })) }); kit(k, [0, 1.15, -1.42], [0, 1, 0], () => bedroll(k, .92, .17))
    }))
    const tur = rig.node(null, P.map(x => x * M)), g = rig.node(tur, [0, 0, 0], [-.17, 0, 0])
    rig.add('turret', tur, k => real(k, () => { k.lathe([[0, -.075], [.05, -.075], [.05, -.115], [0, -.115]].reverse(), { n: 12 }); for (const s of [1, -1]) k.at(s * .066, -.045, 0, () => box(k, .014, .12, .07, { b: .004 })); k.at(.075, -.03, 0, () => k.rod(.02, .05, { axis: 'x', m: 'metal', n: 7 })) }))
    rig.main = { ...rig.add('main', g, k => real(k, () => { shoulderGear(k); return vickers(k, { feed: false }) })), mouth: [[0, 0, .82 * M]] }
    return { tur }
  },
}
