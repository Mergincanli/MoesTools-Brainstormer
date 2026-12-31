// The American half-tracks, M2, M3 and M5: a lorry's nose in armour on wheels in front and a rubber track behind.
import { lerp, skin } from '../../forms.js'
import { mark } from './marks.js'
import { aerial, jerrycan, lampGuard, tool, wrapMark } from './armour.js'
import { M, box, americanGear, axle, beam, bench, bent, browning50, dashboard, ditchRoller, headlamp, kit, leafSpring, painted, panel, pedestal, pipe, put, radiator, real, rivets, roll, seam, seat, steeringWheel, stencil, tire, towHook, wheelLooks, windscreen } from './rolling.js'

export const models = {}
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const Z = [-3.04, -.07] // the ends of the box behind
const PI = Math.PI, LIFT = .047 // the rubber band of the shared gear ends this much below its wheels' ground (m)

/** The running gear of all of them, with the band flat on the ground beside the front wheels: the shared gear is hung a little higher. */
export function halfTrackGear(rig, { springs = true, wheel = wheelLooks.combat, ...o } = {}) {
  const higher = Object.create(rig); higher.node = (p, at = [0, 0, 0], ...more) => (p ? rig.node(p, at, ...more) : rig.node(null, [at[0], at[1] + LIFT * M, at[2]], ...more))
  const g = americanGear(higher, { z: -1.4, ...o }); roll(rig, [[.82, 2.12, .49, .22]], wheel); rig.add('drive', null, k => real(k, () => under(k, springs))); return g
}

/** The same front wheel with fewer triangles, for the variants that carry much above it. */
export function combatLight(k, r, w) {
  const h = w / 2, q = r * .62, X = (p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }); tire(k, r, w, { tread: 'bar', rim: .6, n: 18 }); X([[0, -h * .5], [q, -h * .7]], { m: 'frame', n: 14 })
  X([[q, h * .6], [q * 1.02, h * .84], [q * .92, h * .8], [q * .77, h * .7], [q * .7, h * .42], [q * .48, h * .2], [q * .4, h * .38], [q * .3, h * .5], [q * .26, h * .86], [q * .16, h * .94], [q * .14, h * 1.1], [0, h * 1.12]], { hi: [1] })
  const ring = (n, R, x, fn, from = 0) => k.one(() => { for (let i = 0; i < n; i++) { const a = from + i / n * PI * 2; k.at(0, 0, 0, () => k.at(x, R, 0, fn), [a, 0, 0]) } })
  ring(10, q * .845, h * .76, () => X([[q * .04, 0], [0, q * .035]], { n: 4 })); ring(5, q * .6, h * .34, () => X([[q * .1, 0], [0, .003]], { m: 'ink', n: 8 })); ring(6, q * .37, h * .42, () => X([[q * .05, 0], [0, q * .05]], { m: 'metal', n: 4 }), .3)
}
/** The nose, the same on all of them: hood, radiator behind slats, fenders, bumper. army 'su': no star, those they got carried numbers. bumper: false leaves it to winchBumper(). */
export function nose(k, army = 'us', { bumper = true, number = 'USA 4063351' } = {}) {
  k.mirror(s => {
    const side = panel(k, [[.49, 1.5, 2.28], [.52, .88, 2.43], [.92, .88, .72], [.92, 1.63, .72], [.84, 1.63, 1.06]], { hi: [4] }); rivets(k, [.53, .93, 2.36], [.89, .93, .8], 9, side.n, .013); rivets(k, [.52, 1.45, 2.24], [.83, 1.58, 1.12], 7, side.n, .013)
    seam(k, [.845, 1.62, 1.0], [.845, .9, 1.0], side.n); put(k, [.735, 1.33, 1.42], side.n, () => stencil(k, number, .1, { on: side.id }))
    // the fender: a full curve over the wheel that runs down to the running board, with a turned edge
    const line = [[2.67, .96], [2.65, 1.06], [2.56, 1.16], [2.4, 1.235], [2.2, 1.262], [2.02, 1.24], [1.88, 1.17], [1.76, 1.05], [1.38, .52]], inner = [.46, .46, .47, .49, .53, .58, .62, .65, .74]
    bent(k, line, 0, 0, .022, { soft: true, wide: inner.map(x => [x, .965]) }); bent(k, line, .95, .975, .06, { soft: true })
    k.at(.79, .51, .72, () => box(k, .36, .03, 1.36, { b: .008 }))
    // the lamp with its guard, and the hook on the bumper
    k.at(.65, 1.4, 2.38, () => headlamp(k, .092, { foot: .1 })); kit(k, [.65, 1.24, 2.38], [0, 1, 0], () => lampGuard(k, .42, .56, .5)); if (bumper) { k.at(.37, .87, 2.56, () => towHook(k, 1.1)); beam(k, [.34, .8, 2.0], [.34, .8, 2.62], .06, .12) }
  })
  const hood = panel(k, [[.49, 1.5, 2.28], [.84, 1.63, 1.06], [-.84, 1.63, 1.06], [-.49, 1.5, 2.28]], { out: [0, 1, 0], hi: [3] }), top = hood.n
  for (const x of [0, .34, -.34]) seam(k, [x, 1.5, 2.26], [x * 1.62, 1.628, 1.08], top); k.one(() => { for (const x of [.34, -.34]) for (const t of [.15, .5, .85]) put(k, [x * (1 + .62 * t), 1.5 + .13 * t, 2.28 - 1.22 * t], top, () => box(k, .05, .03, .1, { b: .008 })) }); for (const s of [1, -1]) put(k, [s * .2, 1.52, 2.12], top, () => pipe(k, [[-.06, 0, 0], [-.05, .035, 0], [.05, .035, 0], [.06, 0, 0]], .009))
  k.at(0, .88, 2.45, () => radiator(k, 1.02, .62, { top: .96, lean: .155, slats: 6, open: .42, rim: .03 }))
  if (bumper) k.at(0, .8, 2.64, () => box(k, 1.54, .15, .05, { b: .012 })); if (army !== 'su') kit(k, [0, 1.565, 1.68], top, () => painted(k, hood.id, () => mark(k, army, .3 * M)))
  return top
}
/** The cab: doors with their armoured top halves folded down, the windscreen under its raised plate, three seats. plain: simpler seats and dials, where the triangles are wanted elsewhere. */
export function cab(k, { plain = false } = {}) {
  k.mirror(s => {
    panel(k, [[.92, 1.6, .72], [.92, .88, .72], [.92, .88, Z[1]], [.92, 1.6, Z[1]]], { hi: [3] }); seam(k, [.921, 1.59, .66], [.921, .95, .66], [1, 0, 0]); seam(k, [.921, 1.59, .02], [.921, .95, .02], [1, 0, 0]); seam(k, [.921, .95, .66], [.921, .95, .02], [1, 0, 0])
    panel(k, [[.92, 1.63, 1.05], [.92, 1.98, .7], [.92, 1.98, .6], [.92, 1.6, .66], [.92, 1.6, .74]], { from: [0, 1.7, .8] })
    k.at(.95, 1.42, .34, () => { box(k, .022, .31, .62, { b: .006 }); k.at(.013, .02, .1, () => box(k, .008, .05, .2, { m: 'ink', b: 0 })) }, [0, 0, .06]); k.one(() => { for (const z of [.12, .56]) k.at(.945, 1.59, z, () => k.rod(.02, .1, { m: 'main', n: 8, b: .003 })) }); k.at(.935, 1.18, .14, () => box(k, .03, .03, .12, { m: 'metal', b: .006 })); rivets(k, [.921, 1.0, -.03], [.921, 1.55, -.03], 5, [1, 0, 0], .012)
  })
  k.at(0, 1.62, 1.045, () => windscreen(k, 1.78, .5, { panes: 2, bar: .05, th: .035, fold: -.76 }))
  // the armoured plate over the glass, swung up on its rods
  k.at(0, 2.0, .93, () => { box(k, 1.8, .024, .52, { b: .008 }); for (const s of [1, -1]) k.at(s * .42, .014, -.02, () => box(k, .36, .008, .05, { m: 'ink', b: 0 })) }, [.07, 0, 0]); for (const x of [.62, 0, -.62]) pipe(k, [[x, 1.64, 1.05], [x, 1.97, 1.12]], .011, 'metal', 5)
  beam(k, [.92, 1.93, Z[1] - .02], [-.92, 1.93, Z[1] - .02], .05, .05)
  k.at(0, .86, .38, () => box(k, 1.8, .03, .9, { m: 'frame', b: .006 })); for (const x of [.52, 0, -.52]) k.at(x, .87, .2, () => (plain ? (k.at(0, .16, 0, () => box(k, .4, .32, .4, { m: 'frame', b: 0 })), k.at(0, .35, 0, () => box(k, .43, .11, .42, { m: 'trim', b: .03 })), k.at(0, .62, -.2, () => box(k, .43, .46, .1, { m: 'trim', b: .03 }), [-.12, 0, 0])) : seat(k, { h: .32, back: .46, m: 'trim' }))); k.at(.52, 1.52, .52, () => steeringWheel(k, .2, { tilt: .55 })); k.at(0, 1.5, .86, () => dashboard(k, 1.6, .18, { dials: plain ? 2 : 5, at: .3 })); for (const x of [.16, .26]) pipe(k, [[x, .88, .62], [x + .03, 1.2, .52]], .012, 'metal', 5)
  kit(k, [.99, 1.62, .98], [1, 0, 0], () => k.lathe([[.0, 0], [.13, .02], [.14, .05], [0, .06]], { n: 12, m: 'frame' })); pipe(k, [[.84, 1.4, 1.1], [.98, 1.5, 1.08], [1.0, 1.62, 1.0]], .009, 'main', 5)
}
/** The box behind: flat plates bolted together, racks for mines along the sides, one narrow door at the back. long: where its rear wall stands. */
export function bed(k, { back = Z[0], racks = true, army = 'us' } = {}) {
  const f = Z[1], sides = []
  k.mirror(s => {
    const wall = panel(k, [[.98, 1.98, f], [.98, 1.12, f], [.98, 1.12, back], [.98, 1.98, back]], { hi: [3] }); sides.push(wall.id); panel(k, [[.98, 1.98, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, 1.98, f]], { out: [0, 0, 1] })
    for (const y of [1.93, 1.42]) rivets(k, [.981, y, f - .08], [.981, y, back + .08], 10, [1, 0, 0], .014); seam(k, [.981, 1.97, f - 1.5], [.981, 1.36, f - 1.5], [1, 0, 0]); for (const z of [f - 1.42, f - 1.58]) rivets(k, [.981, 1.86, z], [.981, 1.5, z], 4, [1, 0, 0], .012)
    // the floor over the track, the well between the tracks, and the skirts at both ends of the track
    panel(k, [[.98, 1.045, f], [.98, 1.045, back], [.6, 1.045, back], [.6, 1.045, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.0, f + .8], [.6, .74, f + .8], [.6, .74, back], [.6, 1.0, back]], { out: [1, 0, 0] })
    panel(k, [[.965, 1.13, back], [.965, .76, back], [.965, .8, back + .12], [.965, 1.02, back + .3], [.965, 1.13, back + .62]], { out: [1, 0, 0] }); panel(k, [[.945, 1.13, f - .34], [.945, 1.02, f - .16], [.945, .66, f + .07], [.945, .5, f + .12], [.945, .9, f + .14], [.945, 1.13, f]], { out: [1, 0, 0] })
    if (racks) {
      const x = 1.095, a = f - .04, b = back + .04; k.at(1.04, 1.13, (a + b) / 2, () => box(k, .13, .02, a - b, { b: .005 })); for (const y of [1.155, 1.35]) k.at(x, y, (a + b) / 2, () => box(k, .022, .045, a - b, { b: .005 })); for (const t of [0, .5, 1]) beam(k, [x, 1.13, a + (b - a) * t], [x, 1.37, a + (b - a) * t], .05, .03); for (const y of [1.155, 1.35]) for (const z of [a, b]) beam(k, [.98, y, z], [x, y, z], .03, .045)
    }
    // inside: the fuel tank behind the front seats, then five men on each side with their backs to the wall
    k.at(.77, 1.36, f - .3, () => box(k, .38, .7, .5, { b: .02 })); k.at(.71, 1.0, f - 1.78, () => bench(k, 2.2, { n: 5, d: .36, h: .24, back: .32, gap: .1, wall: .04, m: 'trim' }))
  })
  k.at(0, .75, (f + back) / 2, () => box(k, 1.2, .03, f - back, { m: 'frame', b: .006 }))
  // the rear wall with its door
  panel(k, [[.98, 1.98, back], [.98, 1.1, back], [.84, .74, back], [-.84, .74, back], [-.98, 1.1, back], [-.98, 1.98, back]], { out: [0, 0, -1], hi: [5] }); k.at(0, 1.4, back - .018, () => box(k, .62, 1.16, .03, { b: .008 })); const door = k.piece; k.one(() => { for (const y of [1.0, 1.4, 1.8]) k.at(-.33, y, back - .035, () => k.rod(.022, .14, { axis: 'y', m: 'main', n: 8, b: .004 })) }); k.at(.24, 1.42, back - .04, () => pipe(k, [[0, -.08, 0], [0, -.07, -.05], [0, .07, -.05], [0, .08, 0]], .011, 'metal'))
  if (army !== 'su') kit(k, [0, 1.68, back - .034], [0, 0, -1], () => painted(k, door, () => mark(k, army, .12 * M))); k.mirror(() => { k.at(.74, 1.02, back - .02, () => { box(k, .14, .1, .04, { b: .008 }); k.at(0, 0, -.02, () => k.lathe([[0, -.02], [.035, -.018], [.035, 0]], { axis: 'z', m: 'panel', n: 12 })) }); rivets(k, [.42, 1.9, back - .001], [.92, 1.9, back - .001], 5, [0, 0, -1], .013); rivets(k, [.42, 1.16, back - .001], [.92, 1.16, back - .001], 5, [0, 0, -1], .013) })
  k.at(0, .64, back - .02, () => { box(k, 1.5, .1, .05, { m: 'frame', b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.3), [0, Math.PI, 0]) })
  return sides // the ids of its two walls, for numbers painted on them
}
/** Springs, axle and frame under it. */
const under = (k, springs = true) => { if (springs) k.at(0, .5, 2.12, () => axle(k, .72, { off: -.12, r: .045 })); else beam(k, [-.7, .5, 2.12], [.7, .5, 2.12], .09, .09); for (const s of [1, -1]) k.at(s * .5, .62, 2.12, () => (springs ? leafSpring(k, 1.0, { arch: .06 }) : box(k, .06, .06, .9, { m: 'frame', b: 0 }))); k.at(0, .72, .9, () => box(k, .86, .22, 3.0, { m: 'frame', b: .02 })); k.at(0, .7, -1.5, () => box(k, .86, .14, 3.0, { m: 'frame', b: .02 })) }

// M3 half-track: a long open box of flat bolted plates behind a lorry's nose with slats before the radiator, the unditching roller in front, one bogie and a rubber band behind, mine racks along the sides, the .50 on its post.
models['us-half-track-m3'] = {
  family: 'us-half-track', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    halfTrackGear(rig)
    rig.add('body', null, k => real(k, () => {
      nose(k, army); cab(k); const walls = bed(k, { army }); k.at(0, .8, 2.665, () => ditchRoller(k, 1.12, { z: .265 }))
      for (const [i, s] of [1, -1].entries()) if (army === 'su') put(k, [s * .981, 1.68, -1.05], [s, 0, 0], () => stencil(k, '327', .3, { on: walls[i] })); else kit(k, [s * .981, 1.67, -1.0], [s, 0, 0], () => painted(k, walls[i], () => mark(k, army, .22 * M)))
      // the box with tools on the right running board, a can on the left one, an axe on the box, blankets on the rack
      k.at(-.79, .715, .84, () => { box(k, .34, .38, .66, { b: .012 }); k.at(-.172, .06, 0, () => box(k, .01, .02, .6, { m: 'ink', b: 0 })) }); kit(k, [-.965, .8, .84], [-1, 0, 0], () => tool(k, 'axe', .62), [0, 0, 1]); kit(k, [.8, .525, 1.02], [0, 1, 0], () => jerrycan(k), [0, 0, 1], .95); kit(k, [.8, .525, .8], [0, 1, 0], () => jerrycan(k), [0, 0, 1], .95)
    }))
    const tur = rig.node(null, [0, 2.12 * M, -.98 * M]); rig.add('body', null, k => real(k, () => k.at(0, .77, -.98, () => pedestal(k, 1.29))))
    const g = rig.add('main', tur, k => real(k, () => browning50(k))); rig.main = { ...g, mouth: [[0, 0, 1.14 * M]] }
    return { tur }
  },
}

/** The front of those with a winch: a deep bumper that bows forward around the drum, hooks on its ends. */
export function winchBumper(k) {
  const L = [[.79, 2.66], [.76, 2.74], [.44, 2.8], [.34, 2.86], [.27, 3.0], [.2, 3.04]], way = [...L, ...[...L].reverse().map(([x, z]) => [-x, z])], h = [.085, .085, .09, .1, .1, .1, .1, .1, .1, .09, .085, .085]
  skin(k, way.map(([x, z], i) => [[x, .8 + h[i] - (i > 2 && i < 9 ? .03 : 0), z], [x, .8 - h[i] - (i > 2 && i < 9 ? .03 : 0), z], [x * .985, .8 - h[i] - (i > 2 && i < 9 ? .03 : 0), z - .05], [x * .985, .8 + h[i] - (i > 2 && i < 9 ? .03 : 0), z - .05]]), { hi: [3] })
  for (const s of [1, -1]) { beam(k, [s * .36, .8, 2.0], [s * .36, .8, 2.82], .06, .13); k.at(s * .62, .89, 2.72, () => towHook(k, 1.1)) }
  k.at(0, .86, 2.86, () => { k.lathe([[0, -.26], [.115, -.26], [.115, -.235], [.08, -.235], [.08, .235], [.115, .235], [.115, .26], [0, .26]], { axis: 'x', m: 'metal', n: 12, hi: [3] }); k.one(() => { for (let i = 0; i < 7; i++) k.at(-.2 + i * .066, 0, 0, () => k.lathe([[.08, -.012], [.09, 0], [.08, .012]], { axis: 'x', m: 'frame', n: 8 })) }); for (const s of [1, -1]) k.at(s * .31, -.01, -.02, () => box(k, .09, .2, .2, { b: .03 })) })
}
/** The low box of the M16 and the M17: its upper edges are folded down outside, so that the guns can fire level; no door behind but lockers. Inside: chests of rounds along the walls and the foot of the gun mount. top: the height of its walls. */
export function bedLow(k, { back = Z[0], top = 1.74 } = {}) {
  const f = Z[1], ids = []
  k.mirror(s => {
    ids.push(panel(k, [[.98, top, f], [.98, 1.12, f], [.98, 1.12, back], [.98, top, back]], { hi: [3] }).id); panel(k, [[.98, top, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, top, f]], { out: [0, 0, 1] }); beam(k, [.95, top - .05, f + .02], [.95, 1.98, f + .02], .07, .05, { up: [0, 0, 1] })
    // the flap that hangs outside, deeper behind than in front, on its hinges
    const flap = panel(k, [[1.0, top + .005, f - .03], [1.03, 1.44, f - .03], [1.03, 1.44, f - 1.2], [1.02, 1.56, f - 1.36], [1.02, 1.56, f - 2.4], [1.03, 1.44, f - 2.56], [1.03, 1.44, back + .06], [1.0, top + .005, back + .04]], { out: [1, 0, 0], hi: [7], th: .014 }); ids.push(flap.id); k.one(() => { for (const z of [.35, .95, 1.6, 2.25, 2.75]) k.at(.995, top + .01, f - z, () => box(k, .05, .03, .1, { b: .005 })) }); for (const z of [.14, .6, 1.25, 2.15, 2.8]) put(k, [1.022, 1.6, f - z], [1, 0, 0], () => k.lathe([[.015, 0], [0, .012]], { n: 6 }))
    rivets(k, [.981, 1.2, f - .08], [.981, 1.2, back + .08], 10, [1, 0, 0], .014); for (const y of [1.32, 1.42]) rivets(k, [.981, y, f - 1.46], [.981, y, f - 1.62], 2, [1, 0, 0], .012); seam(k, [.981, 1.5, f - 1.54], [.981, 1.13, f - 1.54], [1, 0, 0])
    panel(k, [[.98, 1.045, f], [.98, 1.045, back], [.6, 1.045, back], [.6, 1.045, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.045, f + .8], [.6, .74, f + .8], [.6, .74, back], [.6, 1.045, back]], { out: [1, 0, 0] })
    panel(k, [[.965, 1.13, back], [.965, .66, back], [.965, .7, back + .1], [.965, 1.02, back + .3], [.965, 1.13, back + .62]], { out: [1, 0, 0] }); panel(k, [[.945, 1.13, f - .34], [.945, 1.02, f - .16], [.945, .66, f + .07], [.945, .5, f + .12], [.945, .9, f + .14], [.945, 1.13, f]], { out: [1, 0, 0] })
    // spare chests of rounds stand along the wall
    for (const z of [.3, .56]) k.at(.75, 1.05, f - z, () => ammoChest(k, { plain: true }), [0, PI / 2, 0]); k.at(.8, 1.05, back + .4, () => box(k, .3, .5, .6, { b: .02 }))
    // the mud flap behind the band and the tail lamp
    k.at(.8, .56, back - .02, () => box(k, .3, .36, .015, { m: 'rubber', b: .004 }), [.12, 0, 0]); k.at(.84, 1.0, back - .02, () => { box(k, .14, .1, .04, { b: .008 }); k.at(0, 0, -.02, () => k.lathe([[0, -.02], [.035, -.018], [.035, 0]], { axis: 'z', m: 'panel', n: 12 })) })
  })
  k.at(0, .75, (f + back) / 2, () => box(k, 1.2, .03, f - back, { m: 'frame', b: .006 }))
  const rear = panel(k, [[.98, top, back], [.98, 1.1, back], [.84, .74, back], [-.84, .74, back], [-.98, 1.1, back], [-.98, top, back]], { out: [0, 0, -1], hi: [5] }); rivets(k, [.92, 1.06, back - .001], [-.92, 1.06, back - .001], 9, [0, 0, -1], .013)
  // two lockers on the back, the rear flap folded out over them, a blanket roll between
  for (const s of [1, -1]) k.at(s * .58, 1.42, back - .16, () => { box(k, .66, .4, .29, { b: .012 }); k.at(0, .1, -.146, () => box(k, .62, .008, .006, { m: 'ink', b: 0 })); k.one(() => { for (const x of [-.2, .2]) k.at(x, .1, -.15, () => box(k, .05, .09, .02, { b: .004 })) }) }); k.at(0, 1.755, back - .17, () => box(k, 1.94, .018, .36, { b: .006 }), [-.07, 0, 0])
  k.at(0, .64, back - .02, () => { box(k, 1.5, .1, .05, { m: 'frame', b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.3), [0, PI, 0]) })
  return { left: ids[1], right: ids[3], rear: rear.id }
}
/** A chest of 200 rounds for a .50, its round top over the reel: it stands on y = 0 and its arched face looks to +Z. w wide, h high, d deep. plain: fewer details, for a row of them. */
export function ammoChest(k, { w = .34, h = .54, d = .21, plain = false } = {}) {
  const r = w / 2, n = plain ? 6 : 8, P = [[-r, 0], [r, 0], ...Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * PI; return [Math.cos(a) * r, -(h - r) - Math.sin(a) * r] })]
  k.at(0, 0, -d / 2, () => k.plate(P, d, { low: true, b: .014 }), [PI / 2, 0, 0])
  k.at(0, h * .5, 0, () => box(k, w + .012, .022, d + .012, { b: .004 })); if (plain) return
  k.at(0, h - r, d / 2, () => { k.lathe([[.055, 0], [.05, .012], [0, .012]], { axis: 'z', n: 12 }); k.lathe([[.022, .013], [0, .014]], { axis: 'z', m: 'ink', n: 7 }) }); k.at(0, h * .28, d / 2 + .004, () => pipe(k, [[-.05, .02, 0], [-.05, 0, .025], [.05, 0, .025], [.05, .02, 0]], .009, 'metal', 4)); k.one(() => { for (const s of [1, -1]) k.at(s * w * .36, h * .48, d / 2 + .008, () => box(k, .03, .08, .02, { m: 'metal', b: 0 })) })
}
/** The heavy Browning of an aircraft mount: no grips, only the buffer behind; held at the front of its receiver. Its muzzle is at z = 1.13. */
export function mounted50(k) {
  k.at(0, 0, -.22, () => box(k, .08, .14, .62, { m: 'frame', b: .01 })); k.at(0, .078, -.14, () => box(k, .074, .02, .34, { m: 'frame', b: 0 })); k.lathe([[0, -.64], [.032, -.64], [.036, -.62], [.036, -.53]], { axis: 'z', m: 'frame', n: 7 }); k.at(0, -.09, -.16, () => box(k, .05, .05, .3, { b: 0 }))
  k.lathe([[0, .08], [.044, .08], [.044, .3], [.03, .32], [.027, .34], [.023, 1.06], [.03, 1.07], [.03, 1.13], [.012, 1.13]], { axis: 'z', m: 'frame', n: 8, hi: [6] }); k.one(() => { for (let i = 0; i < 3; i++) for (const a of [0, 1.57, -1.57].slice(0, i % 2 ? 2 : 3)) k.at(0, 0, .12 + i * .06, () => k.at(0, .0445, 0, () => box(k, .026, .003, .034, { m: 'ink', b: 0 })), [0, 0, a + (i % 2) * .78]) })
}
/** The turning part of the Maxson mount M45 (M16, M17, trailers M51 and M55), around its middle, y = 0 on its foot: base ring, two drums that hold the guns, the armour apron before the gunner, his sling seat, the charging set behind. */
export function maxson(k) {
  k.lathe([[.55, 0], [.57, .01], [.57, .13], [.6, .14], [.6, .175], [.54, .19], [0, .19]], { n: 24, hi: [4] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * PI * 2; k.at(Math.sin(a) * .598, .157, Math.cos(a) * .598, () => box(k, .02, .02, .02, { m: 'metal', b: 0 }), [0, a, 0]) } })
  // the apron: a bent plate that leans back, open behind, with two flaps and a gap for the sight above it
  const arcs = (R, z0, a = 1.42, t = .026, n = 9) => { const at = (r, i) => { const q = lerp(a, -a, i / (n - 1)); return [Math.sin(q) * r, Math.cos(q) * r + z0] }; return [...Array.from({ length: n }, (_, i) => at(R, i)), ...Array.from({ length: n }, (_, i) => at(R - t, n - 1 - i))] }
  k.loft([{ y: .1, p: arcs(.53, .1) }, { y: .2, p: arcs(.525, .1) }, { y: .98, p: arcs(.36, .04) }], { soft: false }); for (const s of [1, -1]) panel(k, [[s * .055, .97, .385], [s * .3, .97, .235], [s * .28, 1.13, .19], [s * .055, 1.15, .335]], { from: [0, .9, -1], th: .016, hi: [2] })
  k.mirror(() => {
    // the drum in which the guns turn, on its upright
    k.at(.345, .92, -.05, () => { k.lathe([[0, 0], [.37, 0], [.375, .065], [.365, .075], [.32, .075], [.3, .05], [.1, .05], [.085, .1], [0, .1]], { axis: 'x', n: 22, hi: [2] }); k.one(() => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.at(.075, Math.cos(a) * .343, Math.sin(a) * .343, () => k.lathe([[.014, 0], [0, .01]], { axis: 'x', n: 4 })) } }) })
    panel(k, [[.4, .17, .24], [.4, .17, -.42], [.4, .72, -.34], [.4, .72, .2]], { out: [1, 0, 0], th: .05 }); beam(k, [.43, .2, -.36], [.43, .66, -.05], .03, .05)
  })
  // the sling seat and the handles, the engine that charges the batteries, its tank, a foot rail
  k.at(0, .2, -.02, () => box(k, .46, .06, .5, { m: 'frame', b: .01 })); bent(k, [[.12, .5], [-.02, .42], [-.18, .4], [-.3, .48], [-.4, .78]], -.17, .17, .025, { m: 'trim', soft: true }); for (const s of [1, -1]) pipe(k, [[s * .19, .22, .14], [s * .19, .52, .12], [s * .19, .44, -.14], [s * .19, .82, -.42]], .014, 'main', 5); k.at(0, .6, .2, () => { box(k, .1, .16, .08, { m: 'frame', b: .01 }); pipe(k, [[-.09, .1, 0], [-.05, .09, -.04], [.05, .09, -.04], [.09, .1, 0]], .013, 'frame', 5) })
  k.at(0, .2, -.66, () => { box(k, .78, .04, .36, { b: .008 }); k.at(.16, .14, 0, () => box(k, .28, .24, .26, { m: 'frame', b: .02 })); k.at(.16, .3, 0, () => k.lathe([[.07, 0], [.08, .02], [.08, .07], [.04, .09], [0, .09]], { m: 'metal', n: 12 })); k.at(-.36, .33, -.02, () => k.lathe([[0, 0], [.07, 0], [.088, .02], [.088, .3], [.07, .32], [0, .32]], { axis: 'x', n: 16, hi: [1, 3] })); k.at(-.2, .1, .02, () => box(k, .3, .18, .22, { m: 'frame', b: .012 })) })
}
/** The four guns of the Maxson mount with their chests of rounds, around the trunnions. The upper gun sits forward and inside, the lower one further back and outside. Returns the muzzles. */
export function maxsonGuns(k) {
  const mouth = []
  k.mirror(s => {
    k.at(.465, 0, -.05, () => k.loft([{ y: -.04, p: [[-.27, -.12], [.27, .02], [.27, .24], [-.27, .1]] }, { y: .045, p: [[-.27, -.12], [.27, .02], [.27, .24], [-.27, .1]] }], {}), [0, 0, PI / 2]); for (const [x, y, z] of [[.54, .15, .13], [.58, -.15, -.13]]) { k.at(x, y, z, () => mounted50(k)); k.at(x - .04, y - .02, z - .14, () => box(k, .08, .1, .16, { b: .012 })); mouth.push([s * x, y, z + 1.14]) }
    k.at(.8, -.12, .02, () => ammoChest(k)); k.at(.82, -.42, -.26, () => ammoChest(k)); for (const [y, z] of [[.17, .04], [-.12, -.24]]) { k.at(.62, y, z, () => box(k, .07, .07, .11, { b: .01 })); k.one(() => { for (let i = 0; i < 3; i++) k.at(.6 + i * .025, y + .04, z, () => box(k, .015, .018, .1, { m: 'metal', b: 0 })) }) } beam(k, [.5, .22, .0], [.44, .36, .1], .035, .05)
  })
  // the bar with the reflector sight
  pipe(k, [[-.46, .37, .1], [.46, .37, .1]], .02, 'main', 8); k.at(0, .33, .1, () => { box(k, .09, .12, .12, { m: 'frame', b: .014 }); k.at(0, -.01, .05, () => k.lathe([[.045, 0], [.045, .05], [.03, .055]], { axis: 'z', m: 'frame', n: 12, hi: [1] })); k.at(0, .07, -.02, () => box(k, .07, .07, .008, { m: 'glass', b: 0 }), [-.6, 0, 0]) })
  return mouth
}

// M16: the half-track that throws lead at aircraft. The M3's nose with a bowed winch bumper, a lower box with its edges folded down and lockers behind instead of a door, and the turning mount with four heavy machine guns, each with its round-topped chest of rounds.
models['us-half-track-m16'] = {
  family: 'us-half-track', real: true, paint: US, paints: { uk: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us', at = v => v.map(x => x * M), P = [0, 1.2, -1.82]; halfTrackGear(rig, { springs: false, wheel: combatLight })
    rig.add('body', null, k => real(k, () => {
      nose(k, army, { bumper: false, number: 'USA 4048604' }); winchBumper(k); cab(k, { plain: true }); const ids = bedLow(k)
      if (army !== 'su') { for (const s of [1, -1]) kit(k, [s * 1.032, 1.44, -1.38], [s, 0, 0], () => painted(k, s > 0 ? ids.left : ids.right, () => wrapMark(k, army, .27 * M))) }
      k.at(-.79, .715, .84, () => { box(k, .34, .38, .66, { b: .012 }); k.at(-.172, .06, 0, () => box(k, .01, .02, .6, { m: 'ink', b: 0 })) }); kit(k, [.955, .66, .5], [1, 0, 0], () => tool(k, 'shovel', .72), [0, 0, 1]); kit(k, [.955, .8, .52], [1, 0, 0], () => tool(k, 'axe', .7), [0, 0, 1]); kit(k, [.8, .525, 1.02], [0, 1, 0], () => jerrycan(k), [0, 0, 1], .95)
      kit(k, [-.8, 1.98, -.13], [0, 1, 0], () => aerial(k, 1.5)); k.at(0, .76, P[2], () => k.lathe([[.6, 0], [.6, .36], [.57, .44], [0, .44]], { n: 20, hi: [1] }))
    }))
    const tur = rig.node(null, at(P)), g = rig.node(tur, at([0, .92, -.05]), [-.14, 0, 0]); rig.add('turret', tur, k => real(k, () => maxson(k)))
    rig.main = rig.add('main', g, k => { let r; real(k, () => { r = maxsonGuns(k) }); return { mouth: r.map(at) } })
    return { tur }
  },
}
