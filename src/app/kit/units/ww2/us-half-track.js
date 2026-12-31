// The American half-tracks, M2, M3 and M5: a lorry's nose in armour on wheels in front and a rubber track behind.
import { mark } from './marks.js'
import { jerrycan, lampGuard, tool } from './armour.js'
import { M, box, americanGear, axle, beam, bench, bent, browning50, dashboard, ditchRoller, headlamp, kit, leafSpring, painted, panel, pedestal, pipe, put, radiator, real, rivets, roll, seam, seat, steeringWheel, stencil, towHook, wheelLooks, windscreen } from './rolling.js'

export const models = {}
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const Z = [-3.04, -.07] // the ends of the box behind

/** The nose, the same on all of them: hood, radiator behind slats, fenders, bumper. army 'su': no star, those they got carried numbers. */
function nose(k, army = 'us') {
  k.mirror(s => {
    const side = panel(k, [[.49, 1.5, 2.28], [.52, .88, 2.43], [.92, .88, .72], [.92, 1.63, .72], [.84, 1.63, 1.06]], { hi: [4] }); rivets(k, [.53, .93, 2.36], [.89, .93, .8], 9, side.n, .013); rivets(k, [.52, 1.45, 2.24], [.83, 1.58, 1.12], 7, side.n, .013)
    seam(k, [.845, 1.62, 1.0], [.845, .9, 1.0], side.n); put(k, [.735, 1.33, 1.42], side.n, () => stencil(k, 'USA 4063351', .1, { on: side.id }))
    // the fender: a full curve over the wheel that runs down to the running board, with a turned edge
    const line = [[2.67, .96], [2.65, 1.06], [2.56, 1.16], [2.4, 1.235], [2.2, 1.262], [2.02, 1.24], [1.88, 1.17], [1.76, 1.05], [1.38, .52]], inner = [.46, .46, .47, .49, .53, .58, .62, .65, .74]
    bent(k, line, 0, 0, .022, { soft: true, wide: inner.map(x => [x, .965]) }); bent(k, line, .95, .975, .06, { soft: true })
    k.at(.79, .51, .72, () => box(k, .36, .03, 1.36, { b: .008 }))
    // the lamp with its guard, and the hook on the bumper
    k.at(.65, 1.4, 2.38, () => headlamp(k, .092, { foot: .1 })); kit(k, [.65, 1.24, 2.38], [0, 1, 0], () => lampGuard(k, .42, .56, .5)); k.at(.37, .87, 2.56, () => towHook(k, 1.1)); beam(k, [.34, .8, 2.0], [.34, .8, 2.62], .06, .12)
  })
  const hood = panel(k, [[.49, 1.5, 2.28], [.84, 1.63, 1.06], [-.84, 1.63, 1.06], [-.49, 1.5, 2.28]], { out: [0, 1, 0], hi: [3] }), top = hood.n
  for (const x of [0, .34, -.34]) seam(k, [x, 1.5, 2.26], [x * 1.62, 1.628, 1.08], top); k.one(() => { for (const x of [.34, -.34]) for (const t of [.15, .5, .85]) put(k, [x * (1 + .62 * t), 1.5 + .13 * t, 2.28 - 1.22 * t], top, () => box(k, .05, .03, .1, { b: .008 })) }); for (const s of [1, -1]) put(k, [s * .2, 1.52, 2.12], top, () => pipe(k, [[-.06, 0, 0], [-.05, .035, 0], [.05, .035, 0], [.06, 0, 0]], .009))
  k.at(0, .88, 2.45, () => radiator(k, 1.02, .62, { top: .96, lean: .155, slats: 6, open: .42, rim: .03 }))
  k.at(0, .8, 2.64, () => box(k, 1.54, .15, .05, { b: .012 })); if (army !== 'su') kit(k, [0, 1.565, 1.68], top, () => painted(k, hood.id, () => mark(k, army, .3 * M)))
  return top
}
/** The cab: doors with their armoured top halves folded down, the windscreen under its raised plate, three seats. */
function cab(k) {
  k.mirror(s => {
    panel(k, [[.92, 1.6, .72], [.92, .88, .72], [.92, .88, Z[1]], [.92, 1.6, Z[1]]], { hi: [3] }); seam(k, [.921, 1.59, .66], [.921, .95, .66], [1, 0, 0]); seam(k, [.921, 1.59, .02], [.921, .95, .02], [1, 0, 0]); seam(k, [.921, .95, .66], [.921, .95, .02], [1, 0, 0])
    panel(k, [[.92, 1.63, 1.05], [.92, 1.98, .7], [.92, 1.98, .6], [.92, 1.6, .66], [.92, 1.6, .74]], { from: [0, 1.7, .8] })
    k.at(.95, 1.42, .34, () => { box(k, .022, .31, .62, { b: .006 }); k.at(.013, .02, .1, () => box(k, .008, .05, .2, { m: 'ink', b: 0 })) }, [0, 0, .06]); k.one(() => { for (const z of [.12, .56]) k.at(.945, 1.59, z, () => k.rod(.02, .1, { m: 'main', n: 8, b: .003 })) }); k.at(.935, 1.18, .14, () => box(k, .03, .03, .12, { m: 'metal', b: .006 })); rivets(k, [.921, 1.0, -.03], [.921, 1.55, -.03], 5, [1, 0, 0], .012)
  })
  k.at(0, 1.62, 1.045, () => windscreen(k, 1.78, .5, { panes: 2, bar: .05, th: .035, fold: -.76 }))
  // the armoured plate over the glass, swung up on its rods
  k.at(0, 2.0, .93, () => { box(k, 1.8, .024, .52, { b: .008 }); for (const s of [1, -1]) k.at(s * .42, .014, -.02, () => box(k, .36, .008, .05, { m: 'ink', b: 0 })) }, [.07, 0, 0]); for (const x of [.62, 0, -.62]) pipe(k, [[x, 1.64, 1.05], [x, 1.97, 1.12]], .011, 'metal', 5)
  beam(k, [.92, 1.93, Z[1] - .02], [-.92, 1.93, Z[1] - .02], .05, .05)
  k.at(0, .86, .38, () => box(k, 1.8, .03, .9, { m: 'frame', b: .006 })); for (const x of [.52, 0, -.52]) k.at(x, .87, .2, () => seat(k, { h: .32, back: .46, m: 'trim' })); k.at(.52, 1.52, .52, () => steeringWheel(k, .2, { tilt: .55 })); k.at(0, 1.5, .86, () => dashboard(k, 1.6, .18, { dials: 5, at: .3 })); for (const x of [.16, .26]) pipe(k, [[x, .88, .62], [x + .03, 1.2, .52]], .012, 'metal', 5)
  kit(k, [.99, 1.62, .98], [1, 0, 0], () => k.lathe([[.0, 0], [.13, .02], [.14, .05], [0, .06]], { n: 12, m: 'frame' })); pipe(k, [[.84, 1.4, 1.1], [.98, 1.5, 1.08], [1.0, 1.62, 1.0]], .009, 'main', 5)
}
/** The box behind: flat plates bolted together, racks for mines along the sides, one narrow door at the back. long: where its rear wall stands. */
function bed(k, { back = Z[0], racks = true, army = 'us' } = {}) {
  const f = Z[1], sides = []
  k.mirror(s => {
    const wall = panel(k, [[.98, 1.98, f], [.98, 1.12, f], [.98, 1.12, back], [.98, 1.98, back]], { hi: [3] }); sides.push(wall.id); panel(k, [[.98, 1.98, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, 1.98, f]], { out: [0, 0, 1] })
    for (const y of [1.93, 1.42]) rivets(k, [.981, y, f - .08], [.981, y, back + .08], 10, [1, 0, 0], .014); seam(k, [.981, 1.97, f - 1.5], [.981, 1.36, f - 1.5], [1, 0, 0]); for (const z of [f - 1.42, f - 1.58]) rivets(k, [.981, 1.86, z], [.981, 1.5, z], 4, [1, 0, 0], .012)
    // the floor over the track, the well between the tracks, and the skirts at both ends of the track
    panel(k, [[.98, 1.0, f], [.98, 1.0, back], [.6, 1.0, back], [.6, 1.0, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.0, f + .8], [.6, .74, f + .8], [.6, .74, back], [.6, 1.0, back]], { out: [1, 0, 0] })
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
const under = k => { k.at(0, .5, 2.12, () => axle(k, .72, { off: -.12, r: .045 })); for (const s of [1, -1]) k.at(s * .5, .62, 2.12, () => leafSpring(k, 1.0, { arch: .06 })); k.at(0, .72, .9, () => box(k, .86, .22, 3.0, { m: 'frame', b: .02 })); k.at(0, .7, -1.5, () => box(k, .86, .14, 3.0, { m: 'frame', b: .02 })) }

// M3 half-track: a long open box of flat bolted plates behind a lorry's nose with slats before the radiator, the unditching roller in front, one bogie and a rubber band behind, mine racks along the sides, the .50 on its post.
models['us-half-track-m3'] = {
  family: 'us-half-track', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    americanGear(rig, { z: -1.4 }); roll(rig, [[.82, 2.12, .49, .22]], wheelLooks.combat); rig.add('drive', null, k => real(k, () => under(k)))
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
