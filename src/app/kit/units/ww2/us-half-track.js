// The American half-tracks, M2, M3 and M5: a lorry's nose in armour on wheels in front and a rubber track behind.
import { lerp, skin } from '../../forms.js'
import { jerrycan, lampGuard, tool, wrapMark } from './armour.js'
import { M, box, americanGear, axle, beam, bench, bent, browning50, dashboard, ditchRoller, headlamp, kit, leafSpring, painted, panel, pedestal, pipe, put, radiator, real, rivets, roll, seam, seat, steeringWheel, stencil, tire, towHook, wheelLooks, windscreen } from './rolling.js'
import { serial } from './uk-cromwell.js'

export const models = {}
/** A white star painted flat on a wall. */
const star = (k, army, r) => k.at(0, -.034, 0, () => wrapMark(k, army, r))
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const Z = [-2.92, 0] // the ends of the box behind
// Seen from above the front is a wedge: narrow at the radiator, wider to the windscreen, a little wider again to the box behind. Half its width at z, along the hood and along the cab; the foot of the windscreen is at COWL.
const COWL = .74, HX = z => .8 - (z - COWL) * .272, CX = z => .8 + (COWL - z) * .19, HN = [1, 0, .272], CN = [1, 0, .19], hoodY = z => 1.42 + (2.13 - z) * .144
const PI = Math.PI, LIFT = .047 // the rubber band of the shared gear ends this much below its wheels' ground (m)

/** The running gear of all of them, with the band flat on the ground beside the front wheels: the shared gear is hung a little higher. */
export function halfTrackGear(rig, { springs = true, wheel = wheelLooks.combat, ...o } = {}) {
  const higher = Object.create(rig); higher.node = (p, at = [0, 0, 0], ...more) => (p ? rig.node(p, at, ...more) : rig.node(null, [at[0], at[1] + LIFT * M, at[2]], ...more))
  const g = americanGear(higher, { z: -1.32, ...o }); roll(rig, [[.82, 2.12, .49, .22]], wheel); rig.add('drive', null, k => real(k, () => under(k, springs))); return g
}

/** The same front wheel with fewer triangles, for the variants that carry much above it. */
export function combatLight(k, r, w) {
  const h = w / 2, q = r * .62, X = (p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }); tire(k, r, w, { tread: 'bar', rim: .6, n: 18 }); X([[0, -h * .5], [q, -h * .7]], { m: 'frame', n: 14 })
  X([[q, h * .6], [q * 1.02, h * .84], [q * .92, h * .8], [q * .77, h * .7], [q * .7, h * .42], [q * .48, h * .2], [q * .4, h * .38], [q * .3, h * .5], [q * .26, h * .86], [q * .16, h * .94], [q * .14, h * 1.1], [0, h * 1.12]], { hi: [1] })
  const ring = (n, R, x, fn, from = 0) => k.one(() => { for (let i = 0; i < n; i++) { const a = from + i / n * PI * 2; k.at(0, 0, 0, () => k.at(x, R, 0, fn), [a, 0, 0]) } })
  ring(10, q * .845, h * .76, () => X([[q * .04, 0], [0, q * .035]], { n: 4 })); ring(5, q * .6, h * .34, () => X([[q * .1, 0], [0, .003]], { m: 'ink', n: 8 })); ring(6, q * .37, h * .42, () => X([[q * .05, 0], [0, q * .05]], { m: 'metal', n: 4 }), .3)
}
/** The nose, the same on all of them: a wedge of a hood, radiator behind slats, fenders, bumper. army 'su': no star, those they got carried numbers. bumper: false leaves it to winchBumper(). number: the registration on both sides. */
export function nose(k, army = 'us', { bumper = true, number = '4063351' } = {}) {
  k.mirror(s => {
    const side = panel(k, [[.422, 1.42, 2.13], [.4, .86, 2.28], [HX(1.8), .84, 1.8], [HX(1.24), .53, 1.24], [.8, .53, COWL], [.8, 1.62, COWL]], { out: HN, hi: [5] }), n = side.n
    rivets(k, [HX(2.04), 1.39, 2.04], [HX(.86), 1.56, .86], 8, n, .013); rivets(k, [HX(1.12), .6, 1.12], [HX(1.12), 1.02, 1.12], 4, n, .013); seam(k, [HX(.94), 1.58, .94], [HX(.94), .62, .94], n)
    put(k, [HX(1.56), 1.4, 1.56], n, () => stencil(k, 'USA', .075, { on: side.id })); put(k, [HX(1.56), 1.28, 1.56], n, () => serial(k, number, .085, { on: side.id }))
    // the fender: a full curve over the wheel that runs down to the running board in a long slope, with a turned edge and round corners in front
    const line = [[2.47, .95], [2.46, 1.05], [2.4, 1.15], [2.28, 1.225], [2.1, 1.255], [1.93, 1.235], [1.77, 1.16], [1.62, 1.04], [1.2, .52]], outer = line.map((_, i) => (i ? i === 1 ? .945 : .97 : .89))
    bent(k, line, 0, 0, .022, { soft: true, wide: line.map(([z], i) => [Math.max(.41, HX(z) - .012), outer[i]]) }); bent(k, line, 0, 0, .06, { soft: true, wide: outer.map(x => [x - .025, x]) })
    k.at(.79, .51, .61, () => box(k, .36, .03, 1.22, { b: .008 }))
    // the lamp with its guard, and the hook on the bumper
    k.at(.52, 1.35, 2.24, () => headlamp(k, .092, { foot: .08 })); kit(k, [.52, 1.2, 2.24], [0, 1, 0], () => lampGuard(k, .4, .54, .48)); if (bumper) { k.at(.37, .87, 2.48, () => towHook(k, 1.1)); beam(k, [.34, .8, 1.9], [.34, .8, 2.54], .06, .12) }
    // a can in its bracket on the cowl
    const z = 1.02, x = HX(z) + .105; kit(k, [x, 1.05, z], [0, 1, 0], () => jerrycan(k), [-.272, 0, 1], .95); k.at(x - .01, 1.04, z, () => box(k, .2, .02, .38, { b: .005 }), [0, -.265, 0]); k.at(x + .005, 1.22, z, () => box(k, .186, .03, .36, { m: 'trim', b: .004 }), [0, -.265, 0])
  })
  const hood = panel(k, [[.422, 1.42, 2.13], [.8, 1.62, COWL], [-.8, 1.62, COWL], [-.422, 1.42, 2.13]], { out: [0, 1, 0], hi: [3] }), top = hood.n
  // its two wings turn on lines beside the middle
  for (const x of [.14, -.14]) { seam(k, [x, hoodY(2.11), 2.11], [x, hoodY(.8), .8], top); k.one(() => { for (const z of [2.0, 1.86, .94]) put(k, [x, hoodY(z), z], top, () => box(k, .05, .03, .1, { b: .008 })) }) } for (const s of [1, -1]) for (const z of [1.95, 1.1]) put(k, [s * (HX(z) - .07), hoodY(z), z], top, () => pipe(k, [[0, 0, -.06], [0, .035, -.05], [0, .035, .05], [0, 0, .06]], .009))
  k.at(0, .86, 2.29, () => radiator(k, .8, .57, { top: .83, lean: .145, slats: 6, open: .42, rim: .03 }))
  if (bumper) k.at(0, .8, 2.56, () => box(k, 1.54, .15, .05, { b: .012 })); if (army !== 'su') kit(k, [0, hoodY(1.45) + .003, 1.45], top, () => painted(k, hood.id, () => star(k, army, .37 * M)))
  // the mirror of the driver
  k.at(.93, 1.56, 1.3, () => k.lathe([[0, -.012], [.075, -.01], [.08, 0], [.06, .02], [0, .026]], { axis: 'z', n: 16, m: 'frame' })); pipe(k, [[HX(1.3) - .01, 1.34, 1.3], [.8, 1.44, 1.32], [.93, 1.55, 1.32]], .009, 'main', 5)
  return top
}
/** The cab: doors with their armoured top halves folded down, the windscreen under its raised plate, three seats. plain: simpler seats and dials, where the triangles are wanted elsewhere. rails: the bars from the windscreen back to the box. */
export function cab(k, { plain = false, rails = false } = {}) {
  const f = Z[1]
  k.mirror(s => {
    const { n } = panel(k, [[.8, 1.62, COWL], [.8, .53, COWL], [CX(f), .53, f], [CX(f), 1.6, f]], { out: CN, hi: [3] }), at = (z, y, d = .001) => [CX(z) + d, y, z]
    seam(k, at(.57, 1.59), at(.57, .92), n); seam(k, at(.05, 1.59), at(.05, .92), n); seam(k, at(.57, .92), at(.05, .92), n); rivets(k, at(.68, .62), at(.68, 1.5), 6, n, .012)
    // the pillar beside the windscreen
    panel(k, [[.8, 1.625, .79], [.775, 1.985, .6], [.775, 1.985, .49], [.8, 1.62, .66]], { out: [1, 0, 0], inner: 'main', th: .03 })
    // the armoured upper half of the door hangs outside; its slit lies at a slant
    panel(k, [at(.55, 1.585, .032), at(.47, 1.28, .045), at(.07, 1.28, .045), at(.07, 1.585, .032)], { out: CN, th: .02, hi: [3] }); seam(k, at(.4, 1.47, .042), at(.23, 1.4, .044), n, .045); k.one(() => { for (const z of [.14, .46]) k.at(CX(z) + .025, 1.59, z, () => k.rod(.02, .1, { axis: 'z', m: 'main', n: 8, b: .003 })) }); k.at(CX(.15) + .02, 1.1, .15, () => box(k, .03, .03, .12, { m: 'metal', b: .006 }))
    if (rails) { beam(k, [.775, 1.965, .56], [.93, 1.965, f], .035, .035); beam(k, [.94, 1.62, f + .03], [.94, 1.98, f + .03], .05, .09, { up: [0, 0, 1] }) }
  })
  k.at(0, 1.62, .755, () => windscreen(k, 1.56, .4, { panes: 2, bar: .05, th: .035, fold: -.46 })); beam(k, [.3, 1.9, .655], [.46, 1.7, .755], .01, .01, { m: 'ink', b: 0 })
  // the armoured plate over the glass, swung up on its rods
  k.at(0, 1.925, .8, () => { box(k, 1.62, .022, .38, { b: .008 }); for (const s of [1, -1]) k.at(s * .4, .013, -.01, () => box(k, .32, .008, .05, { m: 'ink', b: 0 })) }, [.05, 0, 0]); for (const x of [.5, -.5]) pipe(k, [[x, 1.6, .85], [x, 1.91, .9]], .011, 'metal', 5)
  panel(k, [[.78, .875, COWL - .02], [CX(f) - .02, .875, f], [-CX(f) + .02, .875, f], [-.78, .875, COWL - .02]], { out: [0, 1, 0], m: 'frame', inner: 'frame' }); for (const x of [.5, 0, -.5]) k.at(x, .87, .2, () => (plain ? (k.at(0, .16, 0, () => box(k, .4, .32, .36, { m: 'frame', b: 0 })), k.at(0, .35, 0, () => box(k, .43, .11, .38, { m: 'trim', b: .03 })), k.at(0, .62, -.15, () => box(k, .43, .46, .1, { m: 'trim', b: .03 }), [-.12, 0, 0])) : seat(k, { h: .32, l: .38, back: .46, m: 'trim' }))); k.at(.46, 1.5, .42, () => steeringWheel(k, .2, { tilt: .55 })); k.at(0, 1.5, .67, () => dashboard(k, 1.46, .18, { dials: plain ? 2 : 5, at: .28 })); for (const x of [.16, .26]) pipe(k, [[x, .88, .5], [x + .03, 1.2, .42]], .012, 'metal', 5)
}
/** The box behind: flat plates bolted together, racks for mines along the sides, one narrow door at the back between two folded racks for bedding (stowage). back: where its rear wall stands. */
export function bed(k, { back = Z[0], racks = true, stowage = true, army = 'us' } = {}) {
  const f = Z[1], sides = []
  k.mirror(s => {
    const wall = panel(k, [[.98, 1.98, f], [.98, 1.12, f], [.98, 1.12, back], [.98, 1.98, back]], { hi: [3] }); sides.push(wall.id); panel(k, [[.98, 1.98, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, 1.98, f]], { out: [0, 0, 1] })
    for (const y of [1.93, 1.42]) rivets(k, [.981, y, f - .08], [.981, y, back + .08], 10, [1, 0, 0], .014); seam(k, [.981, 1.97, f - 1.46], [.981, 1.36, f - 1.46], [1, 0, 0]); for (const z of [f - 1.38, f - 1.54]) rivets(k, [.981, 1.86, z], [.981, 1.5, z], 4, [1, 0, 0], .012); k.one(() => { for (let i = 0; i < 7; i++) k.at(.988, 1.83, f - .2 - i * .42, () => box(k, .02, .016, .07, { m: 'metal', b: 0 })) })
    // the floor over the track, the well between the tracks, and the skirts at both ends of the track
    panel(k, [[.98, 1.045, f], [.98, 1.045, back], [.6, 1.045, back], [.6, 1.045, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.0, f + .8], [.6, .74, f + .8], [.6, .74, back + .04], [.6, 1.0, back + .04]], { out: [1, 0, 0] })
    panel(k, [[.965, 1.13, back], [.965, .76, back], [.965, .8, back + .12], [.965, 1.02, back + .3], [.965, 1.13, back + .62]], { out: [1, 0, 0] }); panel(k, [[.945, 1.13, f - .34], [.945, 1.02, f - .16], [.945, .66, f + .07], [.945, .5, f + .12], [.945, .9, f + .14], [.945, 1.13, f]], { out: [1, 0, 0] })
    if (racks) {
      const x = 1.095, a = f - .04, b = back + .04; k.at(1.04, 1.13, (a + b) / 2, () => box(k, .13, .02, a - b, { b: .005 })); for (const y of [1.155, 1.35]) k.at(x, y, (a + b) / 2, () => box(k, .022, .045, a - b, { b: .005 })); for (const t of [0, .5, 1]) beam(k, [x, 1.13, a + (b - a) * t], [x, 1.37, a + (b - a) * t], .05, .03); for (const y of [1.155, 1.35]) for (const z of [a, b]) beam(k, [.98, y, z], [x, y, z], .03, .045)
    }
    // inside: the fuel tank behind the front seats, then five men on each side with their backs to the wall
    k.at(.77, 1.36, f - .3, () => box(k, .38, .7, .5, { b: .02 })); k.at(.71, 1.0, f - 1.77, () => bench(k, 2.14, { n: 5, d: .36, h: .24, back: .32, gap: .1, wall: .04, m: 'trim' }))
  })
  k.at(0, .75, (f + back) / 2 + .02, () => box(k, 1.2, .03, f - back - .06, { m: 'frame', b: .006 }))
  // the rear wall with its door
  panel(k, [[.98, 1.98, back], [.98, 1.1, back], [.84, .74, back], [-.84, .74, back], [-.98, 1.1, back], [-.98, 1.98, back]], { out: [0, 0, -1], hi: [5] }); k.at(0, 1.4, back - .018, () => box(k, .62, 1.16, .03, { b: .008 })); const door = k.piece; pipe(k, [[.29, 1.14, back - .045], [.29, 1.5, back - .05], [.29, 1.86, back - .045]], .012, 'main', 6); k.one(() => { for (const y of [1.16, 1.5, 1.84]) k.at(.29, y, back - .04, () => box(k, .05, .04, .04, { b: .004 })) }); k.one(() => { for (const y of [1.0, 1.4, 1.8]) k.at(-.33, y, back - .035, () => k.rod(.022, .14, { axis: 'y', m: 'main', n: 8, b: .004 })) }); k.at(.2, 1.3, back - .04, () => pipe(k, [[0, -.08, 0], [0, -.07, -.05], [0, .07, -.05], [0, .08, 0]], .011, 'metal'))
  if (army !== 'su') kit(k, [0, 1.58, back - .034], [0, 0, -1], () => painted(k, door, () => star(k, army, .19 * M))); k.mirror(() => { k.at(.74, 1.02, back - .02, () => { box(k, .14, .1, .04, { b: .008 }); k.at(0, 0, -.02, () => k.lathe([[0, -.02], [.035, -.018], [.035, 0]], { axis: 'z', m: 'panel', n: 12 })) }); rivets(k, [.42, 1.9, back - .001], [.92, 1.9, back - .001], 5, [0, 0, -1], .013); rivets(k, [.42, 1.16, back - .001], [.92, 1.16, back - .001], 5, [0, 0, -1], .013) })
  // beside the door a rack folded against the wall on each side: a flat frame with four slats and a slanting strap; mud flaps behind the bands
  if (stowage) k.mirror(() => { const z = back - .075; for (const y of [1.17, 1.84]) beam(k, [.36, y, z], [1.02, y, z], .05, .04); for (const x of [.38, 1.0]) beam(k, [x, 1.17, z], [x, 1.84, z], .05, .045, { up: [0, 0, 1] }); k.one(() => { for (let i = 0; i < 4; i++) k.at(.69, 1.3 + i * .137, z, () => box(k, .6, .038, .014, { b: 0 })) }); beam(k, [.98, 1.8, z - .03], [.5, 1.2, z - .03], .012, .035); for (const y of [1.25, 1.76]) k.at(.37, y, back - .035, () => box(k, .05, .07, .07, { m: 'metal', b: .006 })) })
  k.mirror(() => k.at(.8, .56, back - .02, () => box(k, .3, .36, .015, { m: 'rubber', b: .004 }), [.12, 0, 0]))
  k.at(0, .64, back - .02, () => { box(k, 1.5, .1, .05, { m: 'frame', b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.3), [0, Math.PI, 0]) })
  return sides // the ids of its two walls, for numbers painted on them
}
/** Springs, axle and frame under it. */
const under = (k, springs = true) => { if (springs) k.at(0, .5, 2.12, () => axle(k, .72, { off: -.12, r: .045 })); else beam(k, [-.7, .5, 2.12], [.7, .5, 2.12], .09, .09); for (const s of [1, -1]) k.at(s * .5, .62, 2.12, () => (springs ? leafSpring(k, 1.0, { arch: .06 }) : box(k, .06, .06, .9, { m: 'frame', b: 0 }))); k.at(0, .72, .85, () => box(k, .7, .22, 2.8, { m: 'frame', b: .02 })); k.at(0, .7, -1.42, () => box(k, .86, .14, 2.9, { m: 'frame', b: .02 })) }

/** On the running boards: the box for tools on the right, axe and shovel strapped to the left side of the cab. */
export const gearOutside = k => { k.at(-.8, .71, .84, () => { box(k, .33, .37, .68, { b: .012 }); k.at(-.167, .1, 0, () => box(k, .01, .012, .64, { m: 'ink', b: 0 })) }); const n = [1, 0, .19], fwd = [-.19, 0, 1]; kit(k, [CX(.4) + .015, .66, .4], n, () => tool(k, 'shovel', .7), fwd); kit(k, [CX(.4) + .015, .82, .42], n, () => tool(k, 'axe', .66), fwd) }

// M3 half-track: a long open box of flat bolted plates behind a nose that is a wedge from above, with slats before the radiator, the unditching roller in front, one bogie and a rubber band behind, mine racks along the sides, folded racks beside the rear door, the .50 on its post.
models['us-half-track-m3'] = {
  family: 'us-half-track', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    halfTrackGear(rig)
    rig.add('body', null, k => real(k, () => {
      nose(k, army); cab(k); const walls = bed(k, { army }); k.at(0, .8, 2.585, () => ditchRoller(k, 1.12, { z: .26 }))
      for (const [i, s] of [1, -1].entries()) if (army === 'su') put(k, [s * .981, 1.66, -1.02], [s, 0, 0], () => serial(k, '327', .3, { on: walls[i] })); else kit(k, [s * .981, 1.66, -1.12], [s, 0, 0], () => painted(k, walls[i], () => star(k, army, .25 * M)))
      gearOutside(k)
    }))
    const tur = rig.node(null, [0, 2.12 * M, -.98 * M]); rig.add('body', null, k => real(k, () => k.at(0, .77, -.98, () => pedestal(k, 1.29))))
    const g = rig.add('main', tur, k => real(k, () => browning50(k))); rig.main = { ...g, mouth: [[0, 0, 1.14 * M]] }
    return { tur }
  },
}

/** The front of those with a winch: a deep bumper whose middle bows forward around the drum, its ends run back beside the fenders, a tread plate with a window on each side, two hooks. */
export function winchBumper(k) {
  const L = [[.83, 2.28], [.83, 2.6], [.54, 2.8], [.36, 2.84], [.28, 2.93], [.2, 2.96]], way = [...L, ...[...L].reverse().map(([x, z]) => [-x, z])], h = [.075, .085, .09, .1, .1, .1, .1, .1, .1, .09, .085, .075]
  skin(k, way.map(([x, z], i) => [[x, .8 + h[i] - (i > 2 && i < 9 ? .03 : 0), z], [x, .8 - h[i] - (i > 2 && i < 9 ? .03 : 0), z], [x * .955, .8 - h[i] - (i > 2 && i < 9 ? .03 : 0), z - .05], [x * .955, .8 + h[i] - (i > 2 && i < 9 ? .03 : 0), z - .05]]), { hi: [3] })
  for (const s of [1, -1]) { beam(k, [s * .36, .8, 1.9], [s * .36, .8, 2.8], .06, .13); k.at(s * .6, .89, 2.68, () => towHook(k, 1.1)); panel(k, [[s * .4, .872, 2.28], [s * .81, .872, 2.28], [s * .81, .872, 2.58], [s * .54, .872, 2.76], [s * .4, .872, 2.78]], { out: [0, 1, 0], th: .015 }); panel(k, [[s * .5, .878, 2.34], [s * .72, .878, 2.34], [s * .72, .878, 2.52], [s * .5, .878, 2.52]], { out: [0, 1, 0], th: .004, m: 'ink', inner: null }) }
  k.at(0, .86, 2.62, () => { k.lathe([[0, -.26], [.115, -.26], [.115, -.235], [.08, -.235], [.08, .235], [.115, .235], [.115, .26], [0, .26]], { axis: 'x', m: 'metal', n: 12, hi: [3] }); k.one(() => { for (let i = 0; i < 7; i++) k.at(-.2 + i * .066, 0, 0, () => k.lathe([[.08, -.012], [.09, 0], [.08, .012]], { axis: 'x', m: 'frame', n: 8 })) }); for (const s of [1, -1]) k.at(s * .31, -.01, -.02, () => box(k, .09, .2, .2, { b: .03 })) })
}
/** The low box of the M16 and the M17: its upper edges are folded down outside, so that the guns can fire level; no door behind but lockers. Inside: fuel tanks along the walls and chests of rounds. top: the height of its walls. */
export function bedLow(k, { back = Z[0], top = 1.74 } = {}) {
  const f = Z[1], ids = []
  k.mirror(s => {
    ids.push(panel(k, [[.98, top, f], [.98, 1.12, f], [.98, 1.12, back], [.98, top, back]], { hi: [3] }).id); panel(k, [[.98, top, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, top, f]], { out: [0, 0, 1] }); 
    // the flap that hangs outside, deeper behind than in front, on its hinges
    const flap = panel(k, [[1.0, top + .005, f - .03], [1.03, 1.44, f - .03], [1.03, 1.44, f - 1.2], [1.02, 1.56, f - 1.32], [1.02, 1.56, f - 2.16], [1.03, 1.44, f - 2.28], [1.03, 1.44, back + .06], [1.0, top + .005, back + .04]], { out: [1, 0, 0], hi: [7], th: .014 }); ids.push(flap.id); k.one(() => { for (const z of [.35, .95, 1.6, 2.2, 2.7]) k.at(.995, top + .01, f - z, () => box(k, .05, .03, .1, { b: .005 })) }); for (const z of [.14, .6, 1.25, 2.15, 2.8]) put(k, [1.022, 1.6, f - z], [1, 0, 0], () => k.lathe([[.015, 0], [0, .012]], { n: 6 }))
    rivets(k, [.981, 1.2, f - .08], [.981, 1.2, back + .08], 10, [1, 0, 0], .014)
    panel(k, [[.98, 1.045, f], [.98, 1.045, back], [.6, 1.045, back], [.6, 1.045, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.045, f + .8], [.6, .74, f + .8], [.6, .74, back + .04], [.6, 1.045, back + .04]], { out: [1, 0, 0] })
    panel(k, [[.965, 1.13, back], [.965, .66, back], [.965, .7, back + .1], [.965, 1.02, back + .3], [.965, 1.13, back + .62]], { out: [1, 0, 0] }); panel(k, [[.945, 1.13, f - .34], [.945, 1.02, f - .16], [.945, .66, f + .07], [.945, .5, f + .12], [.945, .9, f + .14], [.945, 1.13, f]], { out: [1, 0, 0] })
    // a fuel tank along each wall behind the seats, two spare chests of rounds in each rear corner
    k.at(.79, 1.28, f - .66, () => { box(k, .3, .44, 1.0, { b: .04 }); k.at(0, .22, -.1, () => k.lathe([[.06, 0], [.06, .02], [.045, .035], [0, .036]], { n: 14, m: 'metal' })) }); for (const x of [.63, .85]) k.at(x, 1.05, back + .4, () => ammoChest(k, { plain: true }), [0, PI / 2, 0])
    // the mud flap behind the band and the tail lamp
    k.at(.8, .56, back - .02, () => box(k, .3, .36, .015, { m: 'rubber', b: .004 }), [.12, 0, 0]); k.at(.84, 1.0, back - .02, () => { box(k, .14, .1, .04, { b: .008 }); k.at(0, 0, -.02, () => k.lathe([[0, -.02], [.035, -.018], [.035, 0]], { axis: 'z', m: 'panel', n: 12 })) })
  })
  k.at(0, .75, (f + back) / 2 + .02, () => box(k, 1.2, .03, f - back - .06, { m: 'frame', b: .006 }))
  const rear = panel(k, [[.98, top, back], [.98, 1.1, back], [.84, .74, back], [-.84, .74, back], [-.98, 1.1, back], [-.98, top, back]], { out: [0, 0, -1], hi: [5] }); rivets(k, [.92, 1.06, back - .001], [-.92, 1.06, back - .001], 9, [0, 0, -1], .013)
  // more chests and a box behind the seats
  for (const x of [.5, .28, .06]) k.at(x, .77, f - .3, () => ammoChest(k, { plain: true }), [0, PI / 2, 0]); k.at(-.4, .77 + .26, f - .34, () => box(k, .46, .52, .46, { b: .02 }))
  // on the back: a short locker left of the middle, a long one right of it, a bucket at the left end; the rear flap is folded out over them, deeper at its ends than in the middle
  for (const [x, w, n] of [[.33, .46, 1], [-.5, .92, 2]]) k.at(x, 1.4, back - .19, () => { box(k, w, .42, .36, { b: .012 }); k.at(0, .13, -.181, () => box(k, w - .04, .008, .006, { m: 'ink', b: 0 })); k.one(() => { for (let i = 0; i <= n; i++) k.at((i / n - .5) * w * .64, .12, -.186, () => box(k, .05, .09, .02, { b: .004 })) }) })
  k.at(.77, 1.42, back - .02, () => { k.lathe([[0, -.27], [.135, -.27], [.142, -.262], [.135, -.25], [.105, 0], [0, 0]], { axis: 'z', n: 16, m: 'metal', hi: [1] }); k.lathe([[.12, -.272], [0, -.272]].reverse(), { axis: 'z', n: 14, m: 'ink' }) })
  const F = (x, d) => [x, top + .015 - d * .22, back + .01 - d]; panel(k, [F(.98, 0), F(.98, .36), F(.5, .36), F(.38, .2), F(-.38, .2), F(-.5, .36), F(-.98, .36), F(-.98, 0)], { out: [0, 1, -.2], th: .014, hi: [7] }); k.one(() => { for (const x of [-.8, -.3, .3, .8]) k.at(x, top + .015, back, () => box(k, .1, .03, .05, { b: .005 })) })
  k.at(0, .64, back - .02, () => { box(k, 1.5, .1, .05, { m: 'frame', b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.3), [0, PI, 0]) })
  return { left: ids[0], right: ids[2], rear: rear.id }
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
    const army = u.army ?? 'us', at = v => v.map(x => x * M), P = [0, 1.2, -1.7]; halfTrackGear(rig, { springs: false, wheel: combatLight })
    rig.add('body', null, k => real(k, () => {
      nose(k, army, { bumper: false, number: '4048604' }); winchBumper(k); cab(k, { plain: true, rails: true }); const ids = bedLow(k)
      if (army !== 'su') { for (const s of [1, -1]) kit(k, [s * .983, 1.345, -1.42], [s, 0, 0], () => painted(k, s > 0 ? ids.left : ids.right, () => star(k, army, .205 * M))) }
      gearOutside(k); k.at(0, .76, P[2], () => k.lathe([[.6, 0], [.6, .36], [.57, .44], [0, .44]], { n: 20, hi: [1] }))
    }))
    const tur = rig.node(null, at(P)), g = rig.node(tur, at([0, .92, -.05]), [-.14, 0, 0]); rig.add('turret', tur, k => real(k, () => maxson(k)))
    rig.main = rig.add('main', g, k => { let r; real(k, () => { r = maxsonGuns(k) }); return { mouth: r.map(at) } })
    return { tur }
  },
}
