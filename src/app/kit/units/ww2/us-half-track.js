// The American half-tracks, M2, M3 and M5: a lorry's nose in armour on wheels in front and a rubber track behind.
import { cross, dot, lerp, skin, sub, unit } from '../../forms.js'
import { aerial, begin, jerrycan, tool, wrapMark } from './armour.js'
import { M, box, americanGear, axle, beam, bench, bent, browning30, browning50, dashboard, ditchRoller, handWheel, headlamp, kit, leafSpring, pack, painted, panel, pedestal, pipe, put, radiator, real, ringed, rivets, roll, seam, seat, steeringWheel, stencil, tire, towHook, windscreen } from './rolling.js'
import { serial } from './uk-cromwell.js'
import { words } from './us-jeep.js'

export const models = {}
/** A white star painted flat on a wall. */
const star = (k, army, r) => k.at(0, -.034, 0, () => wrapMark(k, army, r))
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const Z = [-2.92, 0] // the ends of the box behind
// Seen from above the front is a wedge: narrow at the radiator, wider to the windscreen, a little wider again to the box behind. Half its width at z, along the hood and along the cab; the foot of the windscreen is at COWL.
const COWL = .74, HX = z => .8 - (z - COWL) * .272, CX = z => .8 + (COWL - z) * .19, HN = [1, 0, .272], CN = [1, 0, .19], hoodY = z => 1.42 + (2.13 - z) * .144
const PI = Math.PI, LIFT = .047 // the rubber band of the shared gear ends this much below its wheels' ground (m)

/** The running gear of all of them, with the band flat on the ground beside the front wheels: the shared gear is hung a little higher. */
export function halfTrackGear(rig, { springs = true, wheel = frontWheel, ...o } = {}) {
  const higher = Object.create(rig); higher.node = (p, at = [0, 0, 0], ...more) => (p ? rig.node(p, at, ...more) : rig.node(null, [at[0], at[1] + LIFT * M, at[2]], ...more))
  const g = americanGear(higher, { z: -1.32, ...o }); roll(rig, [[.82, 2.12, .49, .22]], wheel); rig.add('drive', null, k => real(k, () => under(k, springs))); return g
}

/** The front wheel of half-tracks and scout cars, after photographs: a flat ring held by 18 bolts, in it a disc that bulges outward with six gaps at its edge, six nuts, and a hub that stands out. n: corners of the tyre; driven: false for the flat hub of a rear axle. */
export function frontWheel(k, r, w, { n = 21, driven = true } = {}) {
  const h = w / 2, q = r * .62, X = (p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }); tire(k, r, w, { tread: 'bar', rim: .6, n }); X([[0, -h * .5], [q, -h * .7]], { m: 'frame', n: 14 })
  X([[q, h * .6], [q * 1.02, h * .84], [q * .96, h * .84], [q * .9, h * .5], [q * .69, h * .46]], { hi: [1] }); X([[q * .7, h * .44], [q * .66, h * .56], [q * .58, h * .8], [q * .5, h * .86], [q * .28, h * .83]], { hi: [2] }); X(driven ? [[q * .28, h * .8], [q * .28, h * .95], [q * .22, h], [q * .14, h], [q * .125, h * 1.16], [0, h * 1.18]] : [[q * .27, h * .86], [q * .25, h * .78], [0, h * .78]], { n: 14, hi: [1] })
  const ring = (c, R, x, fn, from = 0, size) => k.one(() => { for (let i = 0; i < c; i++) k.at(0, 0, 0, () => k.at(x, R, 0, fn, [0, 0, 0], size), [from + i / c * PI * 2, 0, 0]) })
  ring(18, q * .795, h * .48, () => X([[q * .036, 0], [q * .026, h * .09], [0, h * .1]], { n: 4 })); ring(6, q * .7, h * .5, () => X([[q * .09, 0], [0, .002]], { m: 'ink', n: 8 }), .3, [1, .5, 1]); ring(6, q * .37, h * .84, () => X([[q * .05, 0], [0, q * .06]], { m: 'metal', n: 5 }), .1); ring(8, q * .21, h * (driven ? .99 : .77), () => X([[q * .022, 0], [0, q * .025]], { n: 4 }))
}
/** The same with fewer triangles, for the variants that carry much above it. */
export const combatLight = (k, r, w) => frontWheel(k, r, w, { n: 18 })
/** A face through four corners that looks along n, whatever way they run. N: a normal for each corner. */
const quad = (k, a, b, c, d, n, N, hi = 0) => { if (dot(cross(sub(c, a), sub(d, b)), n) < 0) { [a, b, c, d] = [d, c, b, a]; if (N) N = [...N].reverse() } k.quad(a, b, c, d, N ?? n, undefined, hi) }
/** A pressed sheet through rows of points [x, y, z], round and smooth, th thick to its lower side: fenders. up: which way its upper side looks. low: the colour below. */
export function pressed(k, R, { th = .014, up = [0, 1, 0], m = 'main', low = 'frame' } = {}) {
  const G = R.map((r, i) => r.map((_, j) => { const n = unit(cross(sub(R[Math.min(R.length - 1, i + 1)][j], R[Math.max(0, i - 1)][j]), sub(r[Math.min(r.length - 1, j + 1)], r[Math.max(0, j - 1)]))); return n })), mid = G[R.length >> 1][R[0].length >> 1], s = dot(mid, up) < 0 ? -1 : 1, N = G.map(r => r.map(n => n.map(x => x * s))), B = R.map((r, i) => r.map((p, j) => p.map((x, q) => x - N[i][j][q] * th))), w = R[0].length - 1, l = R.length - 1
  k.one(() => {
    begin(k, m); for (let i = 0; i < l; i++) for (let j = 0; j < w; j++) quad(k, R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], N[i][j], [N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]])
    const edge = (a, b, c, d, o) => quad(k, a, b, d, c, o); for (let i = 0; i < l; i++) for (const [j, q] of [[0, 1], [w, w - 1]]) edge(R[i][j], R[i + 1][j], B[i][j], B[i + 1][j], sub(R[i][j], R[i][q])); for (let j = 0; j < w; j++) for (const [i, q] of [[0, 1], [l, l - 1]]) edge(R[i][j], R[i][j + 1], B[i][j], B[i][j + 1], sub(R[i][j], R[q][j]))
    begin(k, low); for (let i = 0; i < l; i++) for (let j = 0; j < w; j++) { const n = [N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]].map(v => v.map(x => -x)); quad(k, B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j], n[0], n) }
  })
}
/** The left front fender. kind 'white': crowned across, its outer edge rolled down, a beak in front (White, Autocar, Diamond T). 'ihc': flat across, only a narrow turned edge, the front corner cut round (International Harvester). */
export function fender(k, kind) {
  const ihc = kind === 'ihc', line = ihc ? [[2.53, .985], [2.45, 1.07], [2.35, 1.155], [2.24, 1.215], [2.1, 1.245], [1.95, 1.23], [1.8, 1.165], [1.66, 1.06], [1.44, .8], [1.2, .515]] : [[2.5, .9], [2.485, .98], [2.43, 1.09], [2.32, 1.18], [2.2, 1.225], [2.07, 1.24], [1.93, 1.22], [1.78, 1.145], [1.62, 1.02], [1.42, .77], [1.2, .515]]
  const cut = ihc ? [.76, .885, .95] : [.8, .885, .94, .965], D = line.map(([z, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [d[1] / l, -d[0] / l] })
  // across: how far out (0 to 1) and how far off the line
  const C = ihc ? [[0, 0], [.5, 0], [.975, 0], [1, -.03]] : [[0, -.004], [.3, .022], [.6, .024], [.84, .002], [.96, -.034], [1, -.068]]
  pressed(k, line.map(([z, y], i) => { const x0 = Math.max(.41, HX(z) - .012), x1 = cut[i] ?? .97; return C.map(([t, d]) => [lerp(x0, x1, t), y + D[i][1] * d, z + D[i][0] * d]) }))
}
/** The guard of the large lamps up to 1942: a sheet bent to an arch that stands on the fender before the lamp, deeper at the height of the lamp than at its foot, with a grid of wire across its front. Its middle is at x 0, its front at z 0, its foot at y 0, h high, w wide. */
export function lampArch(k, h = .33, w = .25, d = .17) {
  const r = w / 2, c = h - r, A = [[-r, 0, .3], [-r, c * .5, .7], [-r, c, 1], ...[1, 2, 3, 4, 5].map(i => [-Math.cos(i / 6 * PI) * r, c + Math.sin(i / 6 * PI) * r, 1 - .25 * Math.sin(i / 6 * PI)]), [r, c, 1], [r, c * .5, .7], [r, 0, .3]], lean = y => -.06 * y
  pressed(k, [0, 1].map(t => A.map(([x, y, q]) => [x, y, lean(y) - t * d * q])), { th: .009 }); k.one(() => { for (const x of [-r * .36, r * .36]) { const y = c + Math.sqrt(r * r - x * x) - .006; pipe(k, [[x, .05, lean(.05) - .006], [x, y, lean(y) - .006]], .0065, 'metal', 4) } for (const y of [.05, .135, .22]) pipe(k, [[-r, y, lean(y) - .006], [r, y, lean(y) - .006]], .0065, 'metal', 4) })
}
/** The small lamp of 1943 and later on its bracket at the side of the hood: a marker lamp on top, a ring guard before it. Its foot is at 0. */
export function lateLamp(k) {
  k.at(0, .045, -.01, () => box(k, .05, .13, .06, { b: .008 })); beam(k, [-.13, .0, -.05], [.01, .0, -.03], .045, .05); k.at(0, .185, 0, () => headlamp(k, .08)); k.at(0, .29, -.015, () => k.lathe([[0, -.055], [.02, -.045], [.029, -.01], [.029, .03], [.022, .036], [0, .036]], { axis: 'z', n: 10, hi: [3] })); k.at(0, .262, -.01, () => box(k, .02, .03, .03, { b: 0 }))
  pipe(k, [[.0, .02, .06], [.045, .1, .13], [.066, .19, .15], [.05, .275, .145], [0, .315, .135], [-.05, .275, .145], [-.066, .19, .15], [-.045, .1, .13], [0, .02, .06]], .0115, 'main', 5)
}
/** The upper half of the door, hanging outside, with its inner face to us: a plate cut at a slant in front, the frame of the slit on it. at(z, y, d): a place on the door. */
function doorFlap(k, at, out) {
  panel(k, [at(.56, 1.59, .034), at(.43, 1.26, .045), at(.07, 1.26, .045), at(.07, 1.59, .034)], { out, th: .02, hi: [3] })
  const P = [at(.4, 1.36, .044), at(.36, 1.52, .04), at(.16, 1.535, .04), at(.13, 1.345, .044)]; panel(k, P, { out, th: .004, m: 'ink', inner: null }); for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) beam(k, P[i], P[j], .03, .03, { b: 0, up: out }); beam(k, at(.475, 1.55, .04), at(.445, 1.3, .05), .02, .03, { b: 0, up: out })
}
/** The nose, the same on all of them: a wedge of a hood, radiator behind slats, fenders, bumper. army 'su': no star, those they got carried numbers. bumper: false leaves it to winchBumper(). number: the registration on both sides, '' for none. fender: 'white' (crowned, its edge rolled down) or 'ihc' (flat across), else the plain one. late: the small lamps of 1943 and later on brackets at the hood. cans: false leaves out the two on the cowl. mirror: the one of the driver, on a long arm at the left corner of the windscreen. starR: the size of the star on the hood, whose single point looks to the rear. signs(k, id, at, n): other paint on both sides of the hood, at(z, y) is a place there. top(k, id, n): other paint on the hood than the star. */
export function nose(k, army = 'us', { bumper = true, number = '4063351', fender: wing, late = false, cans = true, mirror = false, starR = .37, signs, top: paint } = {}) {
  k.mirror(s => {
    const side = panel(k, [[.422, 1.42, 2.13], [.4, .86, 2.28], [HX(1.8), .84, 1.8], [HX(1.24), .53, 1.24], [.8, .53, COWL], [.8, 1.62, COWL]], { out: HN, hi: [5] }), n = side.n
    rivets(k, [HX(2.04), 1.39, 2.04], [HX(.86), 1.56, .86], 8, n, .013); rivets(k, [HX(1.12), .6, 1.12], [HX(1.12), 1.02, 1.12], 4, n, .013); seam(k, [HX(.94), 1.58, .94], [HX(.94), .62, .94], n)
    if (number) put(k, [HX(1.56), 1.4, 1.56], n, () => stencil(k, 'USA', .075, { on: side.id })); if (number) put(k, [HX(1.56), 1.28, 1.56], n, () => serial(k, number, .085, { on: side.id }))
    signs?.(k, side.id, (z, y) => [HX(z), y, z], n)
    // the fender: a full curve over the wheel that runs down to the running board in a long slope, with a turned edge and round corners in front
    const line = [[2.47, .95], [2.46, 1.05], [2.4, 1.15], [2.28, 1.225], [2.1, 1.255], [1.93, 1.235], [1.77, 1.16], [1.62, 1.04], [1.2, .52]], outer = line.map((_, i) => (i ? i === 1 ? .945 : .97 : .89))
    if (wing) fender(k, wing); else { bent(k, line, 0, 0, .022, { soft: true, wide: line.map(([z], i) => [Math.max(.41, HX(z) - .012), outer[i]]) }); bent(k, line, 0, 0, .06, { soft: true, wide: outer.map(x => [x - .025, x]) }) }
    k.at(.79, .51, .61, () => box(k, .36, .03, 1.22, { b: .008 }))
    // the lamp with its guard, and the hook on the bumper
    if (late) k.at(.545, 1.16, 2.13, () => lateLamp(k)); else { k.at(.52, 1.35, 2.24, () => headlamp(k, .092, { foot: .08 })); k.at(.52, 1.165, 2.375, () => lampArch(k)) } if (bumper) { k.at(.46, .87, 2.48, () => towHook(k, 1.1)); beam(k, [.34, .8, 1.9], [.34, .8, 2.54], .06, .12) }
    // a can in its bracket on the cowl
    if (!cans) return
    const z = 1.02, x = HX(z) + .105; kit(k, [x, 1.05, z], [0, 1, 0], () => jerrycan(k), [-.272, 0, 1], .95); k.at(x - .01, 1.04, z, () => box(k, .2, .02, .38, { b: .005 }), [0, -.265, 0]); k.at(x + .005, 1.22, z, () => box(k, .186, .03, .36, { m: 'trim', b: .004 }), [0, -.265, 0])
  })
  const hood = panel(k, [[.422, 1.42, 2.13], [.8, 1.62, COWL], [-.8, 1.62, COWL], [-.422, 1.42, 2.13]], { out: [0, 1, 0], hi: [3] }), top = hood.n
  // its two wings turn on lines beside the middle
  for (const x of [.14, -.14]) { seam(k, [x, hoodY(2.11), 2.11], [x, hoodY(.8), .8], top); k.one(() => { for (const z of [2.0, 1.86, .94]) put(k, [x, hoodY(z), z], top, () => box(k, .05, .03, .1, { b: .008 })) }) } for (const s of [1, -1]) for (const z of [1.95, 1.1]) put(k, [s * (HX(z) - .07), hoodY(z), z], top, () => pipe(k, [[0, 0, -.06], [0, .035, -.05], [0, .035, .05], [0, 0, .06]], .009))
  // the radiator: four slats, a plain band above them
  k.at(0, .86, 2.29, () => radiator(k, .8, .495, { top: .83, lean: .126, slats: 4, open: 1.2, rim: .03 })); panel(k, [[.415, 1.35, 2.185], [.422, 1.43, 2.155], [-.422, 1.43, 2.155], [-.415, 1.35, 2.185]], { out: [0, .2, 1], hi: [1] })
  if (bumper) k.at(0, .8, 2.56, () => box(k, 1.54, .15, .05, { b: .012 })); if (paint) paint(k, hood.id, top); else if (army !== 'su') kit(k, [0, hoodY(1.55) + .003, 1.55], top, () => painted(k, hood.id, () => star(k, army, starR * M)), [0, 0, -1])
  // the mirror of the driver, far out beside the corner of the windscreen
  if (mirror) { k.at(1.17, 1.79, .72, () => k.lathe([[0, -.03], [.045, -.024], [.066, -.006], [.068, .004], [.06, .008], [0, .009]].map(([r, z]) => [r, -z]).reverse(), { axis: 'z', n: 16, m: 'frame' })); pipe(k, [[.77, 1.86, .655], [.84, 1.87, .67], [1.17, 1.79, .745]], .011, 'main', 6) }
  return top
}
/** The cab: doors with their armoured top halves folded down, the windscreen under its raised plate, three seats. plain: simpler seats and dials, where the triangles are wanted elsewhere. rails: the bars from the windscreen back to the box. flap: the hanging upper half of the door as the photographs of 1943 show it, its front edge cut at a slant, with the frame of the vision slit on its inner face. seats: where they stand. screen: false leaves out the windscreen and the plate over it. */
export function cab(k, { plain = false, rails = false, flap = false, seats = [.5, 0, -.5], screen = true } = {}) {
  const f = Z[1]
  k.mirror(s => {
    const { n } = panel(k, [[.8, 1.62, COWL], [.8, .53, COWL], [CX(f), .53, f], [CX(f), 1.6, f]], { out: CN, hi: [3] }), at = (z, y, d = .001) => [CX(z) + d, y, z]
    seam(k, at(.57, 1.59), at(.57, .92), n); seam(k, at(.05, 1.59), at(.05, .92), n); seam(k, at(.57, .92), at(.05, .92), n); rivets(k, at(.68, .62), at(.68, 1.5), 6, n, .012)
    // the pillar beside the windscreen
    panel(k, [[.8, 1.625, .79], [.775, 1.985, .6], [.775, 1.985, .49], [.8, 1.62, .66]], { out: [1, 0, 0], inner: 'main', th: .03 })
    // the armoured upper half of the door hangs outside; its slit lies at a slant
    if (flap) doorFlap(k, at, CN); else { panel(k, [at(.55, 1.585, .032), at(.47, 1.28, .045), at(.07, 1.28, .045), at(.07, 1.585, .032)], { out: CN, th: .02, hi: [3] }); seam(k, at(.4, 1.47, .042), at(.23, 1.4, .044), n, .045) } k.one(() => { for (const z of [.14, .46]) k.at(CX(z) + .025, 1.59, z, () => k.rod(.02, .1, { axis: 'z', m: 'main', n: 8, b: .003 })) }); k.at(CX(.15) + .02, 1.1, .15, () => box(k, .03, .03, .12, { m: 'metal', b: .006 }))
    if (rails) { beam(k, [.775, 1.965, .56], [.93, 1.965, f], .035, .035); beam(k, [.94, 1.62, f + .03], [.94, 1.98, f + .03], .05, .09, { up: [0, 0, 1] }) }
  })
  if (screen) { k.at(0, 1.62, .755, () => windscreen(k, 1.56, .4, { panes: 2, bar: .05, th: .035, fold: -.46 })); beam(k, [.3, 1.9, .655], [.46, 1.7, .755], .01, .01, { m: 'ink', b: 0 }) }
  // the armoured plate over the glass, swung up on its rods
  if (screen) { k.at(0, 1.925, .8, () => { box(k, 1.62, .022, .38, { b: .008 }); for (const s of [1, -1]) k.at(s * .4, .013, -.01, () => box(k, .32, .008, .05, { m: 'ink', b: 0 })) }, [.05, 0, 0]); for (const x of [.5, -.5]) pipe(k, [[x, 1.6, .85], [x, 1.91, .9]], .011, 'metal', 5) }
  panel(k, [[.78, .875, COWL - .02], [CX(f) - .02, .875, f], [-CX(f) + .02, .875, f], [-.78, .875, COWL - .02]], { out: [0, 1, 0], m: 'frame', inner: 'frame' }); for (const x of seats) k.at(x, .87, .2, () => (plain ? (k.at(0, .16, 0, () => box(k, .4, .32, .36, { m: 'frame', b: 0 })), k.at(0, .35, 0, () => box(k, .43, .11, .38, { m: 'trim', b: .03 })), k.at(0, .62, -.15, () => box(k, .43, .46, .1, { m: 'trim', b: .03 }), [-.12, 0, 0])) : seat(k, { h: .32, l: .38, back: .46, m: 'trim' }))); k.at(.46, 1.5, .42, () => steeringWheel(k, .2, { tilt: .55 })); k.at(0, 1.5, .67, () => dashboard(k, 1.46, .18, { dials: plain ? 2 : 5, at: .28 })); for (const x of [.16, .26]) pipe(k, [[x, .88, .5], [x + .03, 1.2, .42]], .012, 'metal', 5)
}
/** The box behind: flat plates bolted together, racks for mines along the sides, one narrow door at the back between two folded racks for bedding (stowage). back: where its rear wall stands. inside: false leaves out seats and tanks, tail: false the lamps, the bumper and the hook (see tailBolted), joint: false the seam in the middle of the walls and the eyes for the tarpaulin. */
export function bed(k, { back = Z[0], racks = true, stowage = true, army = 'us', inside = true, tail = true, joint = true } = {}) {
  const f = Z[1], sides = []
  k.mirror(s => {
    const wall = panel(k, [[.98, 1.98, f], [.98, 1.12, f], [.98, 1.12, back], [.98, 1.98, back]], { hi: [3] }); sides.push(wall.id); panel(k, [[.98, 1.98, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, 1.98, f]], { out: [0, 0, 1] })
    for (const y of joint ? [1.93, 1.42] : [1.93, 1.15]) rivets(k, [.981, y, f - .08], [.981, y, back + .08], 10, [1, 0, 0], .014); if (joint) { seam(k, [.981, 1.97, f - 1.46], [.981, 1.36, f - 1.46], [1, 0, 0]); for (const z of [f - 1.38, f - 1.54]) rivets(k, [.981, 1.86, z], [.981, 1.5, z], 4, [1, 0, 0], .012); k.one(() => { for (let i = 0; i < 7; i++) k.at(.988, 1.83, f - .2 - i * .42, () => box(k, .02, .016, .07, { m: 'metal', b: 0 })) }) } else seam(k, [.981, 1.97, f - .15], [.981, 1.14, f - .15], [1, 0, 0], .008)
    // the floor over the track, the well between the tracks, and the skirts at both ends of the track
    panel(k, [[.98, 1.045, f], [.98, 1.045, back], [.6, 1.045, back], [.6, 1.045, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.0, f + .8], [.6, .74, f + .8], [.6, .74, back + .04], [.6, 1.0, back + .04]], { out: [1, 0, 0] })
    panel(k, [[.965, 1.13, back], [.965, .76, back], [.965, .8, back + .12], [.965, 1.02, back + .3], [.965, 1.13, back + .62]], { out: [1, 0, 0] }); panel(k, [[.945, 1.13, f - .34], [.945, 1.02, f - .16], [.945, .66, f + .07], [.945, .5, f + .12], [.945, .9, f + .14], [.945, 1.13, f]], { out: [1, 0, 0] })
    if (racks) {
      const x = 1.095, a = f - .04, b = back + .04; k.at(1.04, 1.13, (a + b) / 2, () => box(k, .13, .02, a - b, { b: .005 })); for (const y of [1.155, 1.35]) k.at(x, y, (a + b) / 2, () => box(k, .022, .045, a - b, { b: .005 })); for (const t of [0, .5, 1]) beam(k, [x, 1.13, a + (b - a) * t], [x, 1.37, a + (b - a) * t], .05, .03); for (const y of [1.155, 1.35]) for (const z of [a, b]) beam(k, [.98, y, z], [x, y, z], .03, .045)
    }
    // inside: the fuel tank behind the front seats, then five men on each side with their backs to the wall
    if (inside) k.at(.77, 1.36, f - .3, () => box(k, .38, .7, .5, { b: .02 })); if (inside) k.at(.71, 1.0, f - 1.77, () => bench(k, 2.14, { n: 5, d: .36, h: .24, back: .32, gap: .1, wall: .04, m: 'trim' }))
  })
  k.at(0, .75, (f + back) / 2 + .02, () => box(k, 1.2, .03, f - back - .06, { m: 'frame', b: .006 }))
  // the rear wall with its door
  panel(k, [[.98, 1.98, back], [.98, 1.1, back], [.84, .74, back], [-.84, .74, back], [-.98, 1.1, back], [-.98, 1.98, back]], { out: [0, 0, -1], hi: [5] }); k.at(0, 1.4, back - .018, () => box(k, .62, 1.16, .03, { b: .008 })); const door = k.piece; pipe(k, [[.29, 1.14, back - .045], [.29, 1.5, back - .05], [.29, 1.86, back - .045]], .012, 'main', 6); k.one(() => { for (const y of [1.16, 1.5, 1.84]) k.at(.29, y, back - .04, () => box(k, .05, .04, .04, { b: .004 })) }); k.one(() => { for (const y of [1.0, 1.4, 1.8]) k.at(-.33, y, back - .035, () => k.rod(.022, .14, { axis: 'y', m: 'main', n: 8, b: .004 })) }); k.at(.2, 1.3, back - .04, () => pipe(k, [[0, -.08, 0], [0, -.07, -.05], [0, .07, -.05], [0, .08, 0]], .011, 'metal'))
  if (army !== 'su') kit(k, [0, 1.58, back - .034], [0, 0, -1], () => painted(k, door, () => star(k, army, .19 * M))); k.mirror(() => { if (tail) k.at(.74, 1.02, back - .02, () => { box(k, .14, .1, .04, { b: .008 }); k.at(0, 0, -.02, () => k.lathe([[0, -.02], [.035, -.018], [.035, 0]], { axis: 'z', m: 'panel', n: 12 })) }); rivets(k, [.42, 1.9, back - .001], [.92, 1.9, back - .001], 5, [0, 0, -1], .013); rivets(k, [.42, 1.16, back - .001], [.92, 1.16, back - .001], 5, [0, 0, -1], .013) })
  // beside the door a rack folded against the wall on each side: a flat frame with four slats and a slanting strap; mud flaps behind the bands
  if (stowage) k.mirror(() => { const z = back - .075; for (const y of [1.17, 1.84]) beam(k, [.36, y, z], [1.02, y, z], .05, .04); for (const x of [.38, 1.0]) beam(k, [x, 1.17, z], [x, 1.84, z], .05, .045, { up: [0, 0, 1] }); k.one(() => { for (let i = 0; i < 4; i++) k.at(.69, 1.3 + i * .137, z, () => box(k, .6, .038, .014, { b: 0 })) }); beam(k, [.98, 1.8, z - .03], [.5, 1.2, z - .03], .012, .035); for (const y of [1.25, 1.76]) k.at(.37, y, back - .035, () => box(k, .05, .07, .07, { m: 'metal', b: .006 })) })
  k.mirror(() => k.at(.8, .56, back - .02, () => box(k, .3, .36, .015, { m: 'rubber', b: .004 }), [.12, 0, 0]))
  if (tail) k.at(0, .64, back - .02, () => { box(k, 1.5, .1, .05, { m: 'frame', b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.3), [0, Math.PI, 0]) })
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
      nose(k, army); cab(k); const walls = bed(k, { army }); k.at(0, .8, 2.585, () => ditchRoller(k, .74, { z: .26 }))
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
      nose(k, army, { bumper: false, number: '4048604', late: true }); winchBumper(k); cab(k, { plain: true, rails: true }); const ids = bedLow(k)
      if (army !== 'su') { for (const s of [1, -1]) kit(k, [s * .983, 1.345, -1.42], [s, 0, 0], () => painted(k, s > 0 ? ids.left : ids.right, () => star(k, army, .205 * M))) }
      gearOutside(k); k.at(0, .76, P[2], () => k.lathe([[.6, 0], [.6, .36], [.57, .44], [0, .44]], { n: 20, hi: [1] }))
    }))
    const tur = rig.node(null, at(P)), g = rig.node(tur, at([0, .92, -.05]), [-.14, 0, 0]); rig.add('turret', tur, k => real(k, () => maxson(k)))
    rig.main = rig.add('main', g, k => { let r; real(k, () => { r = maxsonGuns(k) }); return { mouth: r.map(at) } })
    return { tur }
  },
}

// ================================================================ the M5 of International Harvester
/** A standing plate along a way [[x, z, foot = y0]...] seen from above, th thick to the side of mid [x, z]: walls that go round a corner, bent bumpers. Shallow bends are round. lip: how wide its upper edge is turned in. */
export function wayWall(k, P, y0, y1, { th = .02, lip = 0, mid = [0, -1.4], m = 'main', inner = m, edge = .022 } = {}) {
  const S = P.slice(0, -1).map((p, i) => { const q = P[i + 1], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), n = [d[1] / l, -d[0] / l]; return n[0] * ((p[0] + q[0]) / 2 - mid[0]) + n[1] * ((p[1] + q[1]) / 2 - mid[1]) < 0 ? [-n[0], -n[1]] : n }), even = (a, b) => { const s = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l] }
  const near = (i, j) => (S[j] && S[i][0] * S[j][0] + S[i][1] * S[j][1] > .75 ? even(S[i], S[j]) : S[i]), I = (i, d) => { const a = S[i - 1] ?? S[i], b = S[i] ?? S[i - 1], n = even(a, b), c = n[0] * a[0] + n[1] * a[1]; return [P[i][0] - n[0] * d / c, P[i][1] - n[1] * d / c] }, foot = i => P[i][2] ?? y0, v = ([x, z], y) => [x, y, z], w = n => [n[0], 0, n[1]]
  k.one(() => {
    begin(k, m)
    S.forEach((n, i) => { const a = P[i], b = P[i + 1], p = w(near(i, i - 1)), q = w(near(i, i + 1)), N = [p, q, q, p], o = w(n), g = Math.min(edge, (y1 - y0) * .3), up = Math.max(th, lip); if (Math.min(foot(i), foot(i + 1)) < y1 - g) quad(k, v(a, foot(i)), v(b, foot(i + 1)), v(b, y1 - g), v(a, y1 - g), o, N); quad(k, v(a, y1 - g), v(b, y1 - g), v(b, y1), v(a, y1), o, N, 1); quad(k, v(a, y1), v(b, y1), v(I(i + 1, up), y1), v(I(i, up), y1), [0, 1, 0], undefined, 1); quad(k, v(a, foot(i)), v(b, foot(i + 1)), v(I(i + 1, th), foot(i + 1)), v(I(i, th), foot(i)), [0, -1, 0]) })
    for (const i of [0, P.length - 1]) { const o = i ? [P[i][0] - P[i - 1][0], 0, P[i][1] - P[i - 1][1]] : [P[0][0] - P[1][0], 0, P[0][1] - P[1][1]]; quad(k, v(P[i], foot(i)), v(P[i], y1), v(I(i, th), y1), v(I(i, th), foot(i)), o) }
    begin(k, inner); S.forEach((n, i) => { const p = w(near(i, i - 1)).map(x => -x), q = w(near(i, i + 1)).map(x => -x); quad(k, v(I(i, th), foot(i)), v(I(i + 1, th), foot(i + 1)), v(I(i + 1, th), y1), v(I(i, th), y1), w(n).map(x => -x), [p, q, q, p]) })
  })
  return k.piece
}
/** The post M25 of the troop carriers: a square column that narrows upwards on a bolted plate, a funnel for the pin of the gun on top. It stands on y = 0, h high. */
export function postM25(k, h = 1.24) {
  box2(k, .3, .02, .3); rivets(k, [.12, .02, .12], [-.12, .02, .12], 3, [0, 1, 0], .014); rivets(k, [.12, .02, -.12], [-.12, .02, -.12], 3, [0, 1, 0], .014)
  k.loft([{ y: .02, p: [[-.105, -.1], [.105, -.1], [.105, .1], [-.105, .1]] }, { y: h - .12, p: [[-.05, -.055], [.05, -.055], [.05, .055], [-.05, .055]] }], {}); k.lathe([[.045, h - .13], [.052, h - .12], [.052, h - .06], [.038, h - .05], [.044, h - .01], [.06, h], [.04, h], [0, h - .03]], { m: 'metal', n: 12, hi: [5] }); k.at(.06, h - .09, 0, () => k.rod(.012, .08, { axis: 'x', m: 'metal', n: 6 }))
}
const box2 = (k, w, h, l, o) => k.at(0, h / 2, 0, () => box(k, w, h, l, o))
/** The box of the M5: welded and smooth, one wall that runs round both rear corners, a door with its lock bar and three hinges, two bent bumpers beside the pintle. Racks for mines at the sides. Returns the id of its wall. */
export function bedRound(k, { back = Z[0], r = .2, army = 'us' } = {}) {
  const f = Z[1], w = .98, arc = s => Array.from({ length: 6 }, (_, i) => { const a = i / 5 * PI / 2; return [s * (w - r + Math.cos(a) * r), back + r - Math.sin(a) * r] }), all = [[w, f], [w, back + r + .06], ...arc(1), [w - r - .06, back], [-(w - r - .06), back], ...arc(-1).reverse(), [-w, back + r + .06], [-w, f]]
  const id = wayWall(k, all, 1.1, 1.98, { th: .022, lip: .055 }), low = q => Math.max(.58, 1.1 - Math.max(0, f - 2.42 - q) * 1.15) // the lower plates are cut away over the band
  const under = all.slice(1, -1).map(([x, z]) => [x - Math.sign(x) * .004, z + (z === back ? .004 : .003), low(z)]); wayWall(k, [[w - .004, f - 2.42, 1.09], ...under, [-(w - .004), f - 2.42, 1.09]], .58, 1.097, { th: .02, edge: .001 })
  k.mirror(s => {
    panel(k, [[w - .01, 1.97, f], [w - .01, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.92, 1.62, f], [.92, 1.97, f]], { out: [0, 0, 1] }); k.one(() => { for (let i = 0; i < 6; i++) k.at(w + .006, 1.84, f - .24 - i * .44, () => box(k, .02, .014, .07, { m: 'metal', b: 0 })) }); seam(k, [w + .001, 1.1, f - .02], [w + .001, 1.1, back + r + .04], [1, 0, 0], .008)
    // floor over the band, well between the bands, skirts before the sprocket
    panel(k, [[w - .01, 1.045, f], [w - .01, 1.045, back + .05], [.6, 1.045, back + .05], [.6, 1.045, f]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, 1.0, f + .8], [.6, .74, f + .8], [.6, .74, back + .04], [.6, 1.0, back + .04]], { out: [1, 0, 0] }); panel(k, [[.945, 1.13, f - .34], [.945, 1.02, f - .16], [.945, .66, f + .07], [.945, .5, f + .12], [.945, .9, f + .14], [.945, 1.13, f]], { out: [1, 0, 0] })
    const x = 1.095, a = f - .04, b = back + .08; k.at(1.04, 1.13, (a + b) / 2, () => box(k, .13, .02, a - b, { b: .005 })); for (const y of [1.155, 1.355]) k.at(x, y, (a + b) / 2, () => box(k, .022, .05, a - b, { b: .005 })); for (const t of [0, 1]) beam(k, [1.04, 1.13, a + (b - a) * t], [1.04, 1.375, a + (b - a) * t], .13, .03); beam(k, [x + .008, 1.12, (a + b) / 2], [x + .008, 1.42, (a + b) / 2], .05, .02); k.at(1.04, 1.4, (a + b) / 2, () => box(k, .12, .02, .05, { b: .004 }))
    // inside: a fuel tank behind the front seats with its cap, five seats with their backs before the racks for rifles, a gusset in the rear corner
    k.at(.86, 1.2, f - .55, () => { box(k, .185, .88, 1.0, { b: .03 }); k.at(0, .44, .1, () => k.lathe([[.062, 0], [.062, .014], [.045, .03], [0, .032]], { n: 14, m: 'metal' })) }); k.at(.52, .77, f - 1.77, () => bench(k, 2.12, { n: 5, d: .37, h: .26, back: .44, gap: .07, wall: .05, m: 'trim' })); beam(k, [.785, 1.5, f - 1.1], [.785, 1.5, back + .06], .03, .04); panel(k, [[.72, 1.5, f - .66], [.72, .8, f - .66], [.34, .8, f - .66], [.34, 1.0, f - .66]], { from: [.5, 1, -3], th: .012 })
    for (const z of [1.35, 2.25]) { beam(k, [.785, 1.5, f - z], [w - .03, 1.56, f - z - .14], .03, .02); k.one(() => { for (let i = 0; i < 3; i++) k.at(.86, 1.42, f - z - .14 - i * .11, () => box(k, .14, .03, .05, { m: 'metal', b: 0 })) }) } panel(k, [[w - .03, 1.965, back + r + .12], [w - .05, 1.965, back + .1], [w - r - .1, 1.965, back + .03]], { out: [0, 1, 0], th: .012 }); pipe(k, [[w - .2, 1.97, back + .1], [w - .19, 1.985, back + .11], [w - .12, 1.985, back + .18], [w - .11, 1.97, back + .19]], .008, 'metal', 4)
    pipe(k, [[.32, .8, f - .75], [.32, .98, f - .78], [.32, .98, f - 1.2], [.32, .8, f - 1.23]], .012, 'main', 4)
    // on the back: a grab handle, the lamp behind its round hole, the bent bumper, the mud flap
    const z = back - .001, B = [0, 0, -1]; pipe(k, [[.6, 1.63, z], [.6, 1.64, z - .045], [.6, 1.8, z - .045], [.6, 1.81, z]], .012, 'main', 5); put(k, [.72, .9, z + .004], B, () => { k.lathe([[.062, 0], [.066, .008], [.05, .012]], { n: 14, hi: [1] }); k.lathe([[.052, .003], [0, .004]], { m: 'ink', n: 12 }); k.at(0, .006, 0, () => box(k, .1, .008, .018, { b: 0 })); k.at(0, .004, .024, () => box(k, .06, .006, .022, { m: 'panel', b: 0 })) })
    wayWall(k, [[.1, z - .02], [.115, z - .085], [.16, z - .125], [.24, z - .135], [.44, z - .135], [.49, z - .11], [.515, z - .05], [.55, z - .02], [.68, z - .012]], .64, .82, { th: .014, mid: [.35, 0], edge: .012 }); rivets(k, [.61, .77, z - .014], [.61, .69, z - .014], 2, B, .014, 'metal')
    k.at(.8, .43, back - .03, () => box(k, .3, .34, .015, { m: 'rubber', b: .004 }), [.12, 0, 0]); rivets(k, [.36, 1.06, z], [.76, 1.06, z], 4, B, .012); rivets(k, [w + .001, 1.06, back + r + .06], [w + .001, 1.06, back + .56], 3, [1, 0, 0], .012)
  })
  k.at(0, .75, (f + back) / 2 + .02, () => box(k, 1.2, .03, f - back - .06, { m: 'frame', b: .006 }))
  // the door in the back wall: joints, the bar of its lock at the left, hinges at the right; the plate below it that comes off
  const z = back - .001, B = [0, 0, -1]; for (const x of [.3, -.3]) seam(k, [x, 1.975, z], [x, .86, z], B, .014); seam(k, [.52, .86, z], [-.52, .86, z], B, .012); for (const x of [.52, -.52]) seam(k, [x, .86, z], [x, 1.1, z], B, .01); for (const s of [1, -1]) seam(k, [s * .3, 1.1, z], [s * .8, 1.1, z], B, .012)
  pipe(k, [[.29, 1.05, z - .03], [.29, 1.9, z - .03]], .014, 'main', 6); k.one(() => { for (const y of [1.06, 1.24, 1.66, 1.88]) k.at(.29, y, z - .02, () => box(k, .055, .05, .045, { b: .004 })) }); k.at(.29, 1.45, z - .05, () => box(k, .035, .1, .035, { m: 'metal', b: .006 })); beam(k, [.29, 1.47, z - .06], [.21, 1.4, z - .075], .02, .025, { m: 'metal' }); k.one(() => { for (const y of [.98, 1.46, 1.84]) { k.at(-.3, y, z - .008, () => box(k, .1, .1, .014, { b: 0 })); k.at(-.3, y, z - .018, () => k.lathe([[0, -.055], [.016, -.055], [.016, .055], [0, .055]], { n: 7 })) } }); pipe(k, [[.2, 1.36, z], [.2, 1.37, z - .045], [.2, 1.53, z - .045], [.2, 1.54, z]], .011, 'main', 5)
  k.at(0, .72, back - .03, () => { box(k, .15, .16, .05, { b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.25), [0, PI, 0]) })
  if (army !== 'su') kit(k, [-.02, 1.62, z], B, () => painted(k, id, () => star(k, army, .17 * M)))
  return id
}

/** The cradle of the light machine gun on that post: two cheeks beside the receiver on a pin, an arm back to its pistol grip. The gun lies at 0. */
const cradle30 = k => { k.lathe([[0, -.13], [.02, -.13], [.02, -.085], [.034, -.08], [.034, -.055], [0, -.055]], { m: 'metal', n: 10 }); for (const s of [1, -1]) k.at(s * .047, -.035, .0, () => box(k, .012, .09, .16, { b: .004 })); k.at(0, -.072, -.06, () => box(k, .1, .012, .34, { b: .003 })); k.at(.053, -.02, .04, () => k.lathe([[0, 0], [.016, 0], [.016, .014], [0, .016]], { axis: 'x', m: 'metal', n: 8 })) }
// M5: the half-track of International Harvester, first half of 1943. Welded and smooth where the M3 is bolted, both rear corners of its box round, fenders flat across, never a large lamp, bent bumpers beside the pintle; no bedding racks behind; the light .30 on its square post.
models['us-half-track-m5'] = {
  family: 'us-half-track', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us'; halfTrackGear(rig)
    rig.add('body', null, k => real(k, () => {
      nose(k, army, { number: army === 'us' || army === 'su' ? '4062323' : '', fender: 'ihc', late: true }); cab(k, { rails: true, flap: true }); const id = bedRound(k, { army }); k.at(0, .8, 2.585, () => ditchRoller(k, .74, { z: .26 }))
      for (const s of [1, -1]) if (army === 'su') put(k, [s * .981, 1.68, -1.0], [s, 0, 0], () => serial(k, '215', .28, { on: id })); else kit(k, [s * .981, 1.67, -1.42], [s, 0, 0], () => painted(k, id, () => star(k, army, .2 * M)))
      gearOutside(k); k.at(0, .765, -.78, () => postM25(k, 1.42))
      // three pins on each wall on which the bows of the canvas cover are set
      k.mirror(() => { for (const [z, h, a] of [[-.25, .13, 0], [-1.45, .2, 0], [-2.62, .25, .07]]) { pipe(k, [[.952, 1.97, z], [.952 - a, 1.97 + h, z]], .011, 'main', 6); k.at(.952, 1.978, z, () => box(k, .05, .012, .05, { b: 0 })) } })
    }))
    const tur = rig.node(null, [0, 2.3 * M, -.78 * M]), g = rig.add('main', rig.node(tur, [0, 0, 0], [-.12, 0, 0]), k => real(k, () => { browning30(k); cradle30(k) })); rig.main = { ...g, mouth: [[0, 0, .69 * M]] }
    return { tur }
  },
}

// ================================================================ the M21 mortar carrier
/** The foot of the back wall on the late White half-tracks: a bolted plate on each side of a plain one (hook: with the towing hook, else with its row of holes), slanting joints over the corners, the round holes of the lamps. top: up to where the joints run. */
export function tailBolted(k, back, { top = 1.12, y0 = .58, y1 = .8, hook = true } = {}) {
  const z = back - .001, B = [0, 0, -1]
  k.mirror(() => { k.at(.63, (y0 + y1) / 2, back - .012, () => box(k, .66, y1 - y0, .024, { b: .006 })); for (const y of [y0 + .05, y1 - .05]) rivets(k, [.36, y, back - .024], [.92, y, back - .024], 6, B, .013, 'metal'); seam(k, [.95, top, z], [.7, y1 + .02, z], B, .012); put(k, [.86, y1 + .12, z], B, () => { k.lathe([[.056, 0], [.058, .008], [.046, .01]], { n: 14, hi: [1] }); k.lathe([[.047, .003], [0, .004]], { m: 'ink', n: 12 }); k.at(0, .006, 0, () => box(k, .09, .008, .016, { b: 0 })); k.at(0, .005, .02, () => box(k, .055, .006, .02, { m: 'panel', b: 0 })) }) })
  k.at(0, (y0 + y1) / 2, back - .008, () => box(k, .6, y1 - y0 + .04, .014, { b: .004 })); if (hook) k.at(0, (y0 + y1) / 2 + .02, back - .03, () => { box(k, .15, .16, .04, { b: .01 }); k.at(0, 0, -.02, () => towHook(k, 1.25), [0, PI, 0]) }); else for (const [x, r] of [[0, .034], [.13, .022], [.2, .022], [-.13, .022], [-.2, .022]]) put(k, [x, (y0 + y1) / 2, back - .015], B, () => k.at(0, 0, 0, () => k.lathe([[r, .001], [0, .002]], { m: 'ink', n: 10 }), [0, 0, 0], [1, 1, 1.5]))
}
/** A rack on an outer wall, like a ladder that lies along it: two rods with uprights between them, a clamp in the middle. x: the wall, z0 to z1. */
export const ladderRack = (k, x, z0, z1, { y0 = 1.5, y1 = 1.755, n = 8 } = {}) => { for (const y of [y0, y1]) pipe(k, [[x + .03, y, z0], [x + .03, y, z1]], .011, 'main', 5); k.one(() => { for (let i = 0; i <= n; i++) if (i !== n / 2) { const z = lerp(z0, z1, i / n); beam(k, [x + .028, y0, z], [x + .028, y1, z], .014, .014, { b: 0 }) } }); const c = (z0 + z1) / 2; k.at(x + .036, (y0 + y1) / 2 + .02, c, () => box(k, .02, y1 - y0 + .14, .05, { b: .004 })); k.one(() => { for (const z of [z0 - .01, c, z1 + .01]) for (const y of [y0 - .05, y1 + .05]) k.at(x + .015, y, z, () => box(k, .03, .07, .05, { b: 0 })) }) }
/** Bombs of the mortar in their fibre tubes, standing in a rack: nx by nz of them, tin lids up. Its foot is at y = 0, h high. */
export function bombRack(k, nx, nz, h, { d = .105 } = {}) { const w = nx * d + .02, l = nz * d + .02; k.at(0, h / 2 - .06, 0, () => box(k, w, h - .12, l, { b: .006 })); k.at(0, h - .115, 0, () => box(k, w - .02, .004, l - .02, { m: 'ink', b: 0 })); k.one(() => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.at((i - (nx - 1) / 2) * d, 0, (j - (nz - 1) / 2) * d, () => { k.lathe([[d * .44, h - .12], [d * .44, h - .03]], { m: 'frame', n: 8 }); k.lathe([[d * .47, h - .035], [d * .47, h - .01], [d * .3, h], [0, h]], { m: 'metal', n: 8 }) }) }) }
/** The 81 mm mortar M1 on its block, aiming along +Z: the ball of its breech at 0, up: how steep. legs: where the feet of the two-legged mount stand [x, y, z]. Returns the muzzle. */
export function mortar81(k, { up = 1.13, foot = [.24, -.26, .72] } = {}) {
  const w = [0, Math.sin(up), Math.cos(up)], n = [0, -w[2], w[1]], P = (d, off = 0, x = 0) => [x, w[1] * d + n[1] * off, w[2] * d + n[2] * off], along = (d, fn) => put(k, P(d), w, fn, [0, 0, 1])
  along(0, () => { k.lathe([[0, -.03], [.024, -.02], [.028, 0], [.024, .02], [.03, .03], [.05, .036], [.054, .05], [.054, .1], [.05, .115], [.0465, .12], [.0465, 1.2], [.05, 1.205], [.05, 1.257], [.041, 1.26]], { n: 18, hi: [7, 11] }); k.lathe([[.041, 1.26], [.039, 1.1], [0, 1.1]], { m: 'ink', n: 14 }) })
  // the clamp with its two shock absorbers, the cross screw with its wheel at the left, the sight at its end, the gear case, the two legs
  const c = .86; along(c, () => { k.lathe([[.052, -.035], [.062, -.032], [.062, .032], [.052, .035]], { n: 14, hi: [1] }); k.at(0, 0, .085, () => box(k, .13, .06, .05, { b: .01 })); for (const s of [1, -1]) k.at(s * .05, .0, .08, () => k.lathe([[0, -.1], [.017, -.1], [.017, .09], [0, .09]], { m: 'metal', n: 8 })) })
  const S = P(c, .14), F = P(c, .19).map((v, i) => v + [0, -.16, .02][i]); k.at(...S, () => { k.lathe([[0, -.15], [.018, -.15], [.018, .19], [0, .19]], { axis: 'x', m: 'metal', n: 8 }); k.at(.2, 0, 0, () => k.lathe([[0, -.012], [.055, -.012], [.055, .012], [0, .012]], { axis: 'x', n: 14, hi: [1] })); k.at(-.16, .03, 0, () => { box(k, .04, .1, .05, { m: 'frame', b: .006 }); k.at(0, .05, 0, () => k.lathe([[0, -.05], [.014, -.05], [.014, .05], [0, .05]], { axis: 'z', m: 'frame', n: 8 })) }); k.at(0, 0, 0, () => box(k, .09, .06, .06, { b: .01 })) })
  pipe(k, [S, F], .024, 'main', 8); k.at(...F, () => { box(k, .09, .09, .08, { b: .012 }); k.at(-.075, 0, 0, () => k.lathe([[0, -.03], [.012, -.03], [.012, .02], [0, .02]], { axis: 'x', m: 'metal', n: 6 })); pipe(k, [[-.1, 0, 0], [-.105, -.07, 0], [-.15, -.07, 0]], .009, 'metal', 5) })
  for (const s of [1, -1]) { const G = [s * foot[0], foot[1], foot[2]]; pipe(k, [[F[0] + s * .03, F[1] - .02, F[2]], G], .019, 'main', 7); k.at(...G, () => k.lathe([[.04, -.01], [.04, .004], [.02, .012], [0, .012]], { n: 10 })) } const m = t => [0, lerp(F[1], foot[1], t), lerp(F[2], foot[2], t)]; pipe(k, [[foot[0] * .55, m(.55)[1], m(.55)[2]], [-foot[0] * .55, m(.55)[1], m(.55)[2]]], .008, 'metal', 5)
  return P(1.26)
}
/** The block that carries it in the vehicle: a bolted plate on two webs, on it the bolted socket. Its foot is at y = 0, the socket at y = h. */
export function mortarBlock(k, h = .3) { for (const s of [1, -1]) k.at(s * .13, h * .28, 0, () => box(k, .02, h * .56, .32, { b: 0 })); k.at(0, .012, 0, () => box(k, .42, .024, .42, { b: .004 })); k.at(0, h * .58, 0, () => box(k, .4, .028, .4, { b: .005 })); k.loft([{ y: h * .62, p: [[-.15, -.15], [.15, -.15], [.15, .15], [-.15, .15]] }, { y: h * .8, p: [[-.15, -.15], [.15, -.15], [.15, .15], [-.15, .15]] }, { y: h - .02, p: [[-.11, -.11], [.11, -.11], [.11, .11], [-.11, .11]] }], {}); for (const s of [1, -1]) { rivets(k, [s * .17, h * .62, .17], [s * .17, h * .62, -.17], 4, [0, 1, 0], .016, 'metal'); rivets(k, [s * .075, h - .02, .075], [s * .075, h - .02, -.075], 2, [0, 1, 0], .024, 'metal') } }
/** The round post 7115438 for the gun at the back door: a cone on a flange, h high to the pin of the gun. */
export const conePost = (k, h = 1.4) => { k.lathe([[.15, 0], [.15, .018], [.115, .022], [.11, .04], [.05, h - .17], [.044, h - .16], [.044, h - .11], [.056, h - .1], [.056, h - .05], [.03, h - .04], [.03, h], [0, h]], { n: 16, hi: [1, 7] }); rivets(k, [.13, .018, .0], [-.13, .018, 0], 2, [0, 1, 0], .012, 'metal'); beam(k, [0, h * .62, .07], [0, h * .8, .062], .03, .03) }

// M21: the 81 mm mortar on the long box of the M3, White, January 1944. The mortar stands behind the two front seats and fires over them; the .50 stands on a round cone just inside the back door. Racks of rods like ladders over the mine racks, a bowed winch bumper, bedding between upright frames beside the door.
models['us-half-track-m21-mortar'] = {
  family: 'us-half-track', real: true, paint: US,
  build(rig, u) {
    const army = u.army ?? 'us', back = Z[0], at = v => v.map(x => x * M); halfTrackGear(rig, { wheel: combatLight })
    rig.add('body', null, k => real(k, () => {
      nose(k, army, { bumper: false, number: '', fender: 'white', late: true }); winchBumper(k); cab(k, { rails: true, flap: true, seats: [.5, -.5] }); const walls = bed(k, { army, inside: false, stowage: false, tail: false }); tailBolted(k, back, { hook: false }); gearOutside(k)
      for (const [i, s] of [1, -1].entries()) kit(k, [s * .981, 1.63, -.957], [s, 0, 0], () => painted(k, walls[i], () => star(k, army, .19 * M)))
      k.mirror(s => {
        ladderRack(k, .98, -.12, back + .12)
        // bedding between two upright frames on each side of the door
        for (const x of [.4, .93]) { k.at(x, 1.46, back - .075, () => box(k, .03, .72, .15, { b: .005 })); k.at(x, 1.46, back - .15, () => box(k, .06, .72, .012, { b: .003 })) } k.at(.665, 1.12, back - .075, () => box(k, .5, .02, .15, { b: .004 })); for (const x of [.55, .78]) pipe(k, [[x, 1.13, back - .15], [x, 1.8, back - .15]], .011, 'main', 5)
        k.one(() => { for (let i = 0; i < 4; i++) k.at(.665, 1.205 + i * .125, back - .076, () => k.loft([{ y: -.06, p: soft4(.46 - (i % 2) * .03, .11) }, { y: -.03, p: soft4(.49 - (i % 2) * .03, .135) }, { y: .03, p: soft4(.49 - (i % 2) * .03, .135) }, { y: .058, p: soft4(.45 - (i % 2) * .03, .1), hi: true }], { m: 'trim' })) })
      })
      // the step below the door, its two handles
      k.at(0, .93, back - .1, () => box(k, .3, .02, .13, { b: .005 })); for (const s of [1, -1]) k.at(s * .14, .955, back - .1, () => box(k, .015, .05, .13, { b: 0 })); pipe(k, [[.12, 1.78, back - .035], [.11, 1.78, back - .08], [-.11, 1.78, back - .08], [-.12, 1.78, back - .035]], .011, 'main', 5)
      // inside: tubes with bombs along the left wall and in the front corners, chests, lockers under the floor plates, the block of the mortar
      k.at(.77, .77, -1.24, () => bombRack(k, 3, 8, .62)); k.at(-.77, .77, -.62, () => bombRack(k, 3, 4, .62)); k.at(.79, .77, -2.4, () => chest21(k, .7)); k.at(-.79, .77, -2.4, () => chest21(k, .7)); k.at(-.77, .77 + .3, -1.42, () => box(k, .32, .6, .74, { b: .015 })); k.at(-.77, 1.4, -1.42, () => box(k, .34, .03, .76, { b: .006 }))
      for (const s of [1, -1]) { k.at(s * .64, .89, .5, () => bombRack(k, 2, 3, .5)); k.at(s * .4, .8, -1.55, () => box(k, .3, .05, 1.5, { b: .008 })); seam(k, [s * .26, .826, -1.4], [s * .54, .826, -1.4], [0, 1, 0]); seam(k, [s * .26, .826, -2.0], [s * .54, .826, -2.0], [0, 1, 0]); panel(k, [[s * .66, .8, -.36], [s * .66, 1.45, -.36], [s * .42, 1.45, -.16], [s * .42, .8, -.16]], { out: [0, 0, -1], th: .012 }) }
      k.at(-.72, 1.4, -.62, () => pack(k, .3, .2, .4, 'trim')); k.at(0, .77, -.5, () => mortarBlock(k, .33)); k.at(0, .77, back + .28, () => conePost(k, 1.42))
    }))
    const tur = rig.node(null, at([0, 1.12, -.5])); let end; const g = rig.add('main', tur, k => real(k, () => { end = mortar81(k, { up: 1.13, foot: [.22, -.22, .82] }) })); rig.main = { ...g, mouth: [at(end)] }
    rig.add('secondary', rig.node(null, at([0, 2.27, back + .28]), [-.16, .0, 0]), k => real(k, () => browning50(k)))
    return { tur }
  },
}
const soft4 = (w, l) => { const c = Math.min(w, l) * .3; return [[-w / 2 + c, -l / 2], [w / 2 - c, -l / 2], [w / 2, -l / 2 + c], [w / 2, l / 2 - c], [w / 2 - c, l / 2], [-w / 2 + c, l / 2], [-w / 2, l / 2 - c], [-w / 2, -l / 2 + c]] }
/** A chest of the mortar carrier with the pressed ring in its lid, its foot at y = 0, l long. */
const chest21 = (k, l) => { k.at(0, .31, 0, () => box(k, .3, .62, l, { b: .015 })); k.at(0, .635, 0, () => box(k, .32, .03, l + .02, { b: .008 })); k.at(0, .65, .08, () => k.lathe([[.1, 0], [.09, .008], [.075, .002], [.05, .002], [.04, .008], [0, .008]], { n: 16 })) }

// ================================================================ the M15A1 combination gun motor carriage
/** The flat deck behind the cab of the M15 and M15A1: a plate at y 1.2 with a narrow turned edge, the wells and skirts of the hull below it, a locker with a flap and the bolted plates at the back, a box for clips behind each door, the fuel tank between them, rails and the lock for the gun. */
export function deck15(k, back = -2.9) {
  const f = Z[1], Y = 1.2, z = back - .001, B = [0, 0, -1]
  panel(k, [[.98, Y, f], [.98, Y, back], [-.98, Y, back], [-.98, Y, f]], { out: [0, 1, 0], hi: [0, 1, 2] })
  k.mirror(() => {
    k.at(.965, Y - .055, (f + back) / 2, () => box(k, .03, .085, f - back, { b: .008 })); panel(k, [[.96, 1.1, f], [.96, 1.1, back], [.6, 1.1, back], [.6, 1.1, f]], { out: [0, -1, 0], m: 'frame', inner: 'frame' }); panel(k, [[.6, 1.1, f + .8], [.6, .74, f + .8], [.6, .74, back + .04], [.6, 1.1, back + .04]], { out: [1, 0, 0] })
    panel(k, [[.98, 1.16, back], [.98, .68, back], [.98, .7, back + .07], [.98, 1.0, back + .3], [.98, 1.12, back + .42], [.98, 1.16, back + .6]], { out: [1, 0, 0] }); panel(k, [[.979, Y, f - .3], [.979, 1.02, f - .16], [.979, .66, f + .07], [.979, .5, f + .12], [.979, .9, f + .14], [.979, Y, f]], { out: [1, 0, 0] }); panel(k, [[.98, 1.98, f], [.98, 1.0, f], [.62, 1.0, f], [.62, 1.45, f], [.9, 1.62, f], [.9, 1.98, f]], { out: [0, 0, 1] })
    k.at(.785, .5, back - .02, () => box(k, .33, .38, .015, { m: 'rubber', b: .004 }), [.1, 0, 0])
    // the box for clips with a cushion on it, a rail at its outer side
    k.at(.765, Y + .22, f - .2, () => box(k, .41, .44, .37, { b: .014 })); k.at(.765, Y + .455, f - .2, () => box(k, .43, .035, .39, { b: .008 })); k.at(.765, Y + .5, f - .2, () => box(k, .36, .07, .34, { m: 'trim', b: .025 })); for (const q of [.1, .28]) k.at(.975, Y + .32, f - q, () => box(k, .012, .05, .05, { m: 'metal', b: 0 }))
    for (const q of [.05, .35]) pipe(k, [[.93, Y + .4, f - q], [.93, 2.17, f - q]], .016, 'main', 6); for (const y of [1.84, 2.0]) k.at(.93, y, f - .2, () => box(k, .022, .055, .3, { b: .004 }))
  })
  // the plate behind the seats, the tank with its cap, the rail that bows forward, the travelling lock on two springs, the ramp that keeps the guns off the cab
  panel(k, [[.95, 1.72, f - .012], [.95, .8, f - .012], [-.95, .8, f - .012], [-.95, 1.72, f - .012]], { out: [0, 0, 1], inner: 'main', hi: [3] }); k.at(0, Y + .2, f - .2, () => box(k, 1.1, .4, .3, { b: .05 })); k.at(.34, Y + .4, f - .2, () => k.lathe([[.07, 0], [.07, .014], [.05, .03], [0, .034]], { n: 14, m: 'metal' }))
  pipe(k, [[.93, 2.17, f - .3], [.86, 2.19, f - .1], [.5, 2.2, f + .02], [0, 2.2, f + .05], [-.5, 2.2, f + .02], [-.86, 2.19, f - .1], [-.93, 2.17, f - .3]], .016, 'main', 6)
  k.at(0, 1.84, f - .06, () => { box(k, .24, .3, .03, { b: .006 }); rivets(k, [.09, -.1, -.016], [-.09, -.1, -.016], 3, B, .012, 'metal') }); for (const s of [1, -1]) { k.at(s * .085, 1.99, f - .06, () => k.lathe([[.02, 0], [.028, .02], [.02, .04], [.028, .06], [.02, .08], [.028, .1], [.02, .12]], { m: 'metal', n: 8 })); beam(k, [s * .085, 2.1, f - .06], [s * .075, 2.23, f - .06], .025, .04) } k.at(0, 2.12, f - .06, () => box(k, .2, .03, .05, { b: .006 }))
  panel(k, [[.93, 1.985, f + .02], [.9, 2.16, f + .27], [-.9, 2.16, f + .27], [-.93, 1.985, f + .02]], { out: [0, 1, -.5], th: .014, hi: [1], inner: 'frame' }); for (const s of [1, -1]) panel(k, [[s * .93, 1.985, f + .02], [s * .9, 2.16, f + .27], [s * .88, 1.985, f + .27]], { out: [s, 0, 0], th: .012 })
  // the back: the locker with its flap, a ring for the hose at the left, the bolted plates
  panel(k, [[.98, Y, back], [.98, .68, back], [-.98, .68, back], [-.98, Y, back]], { out: B, hi: [3] }); k.at(0, 1.07, back - .012, () => box(k, 1.12, .23, .022, { b: .006 })); k.one(() => { for (const s of [1, -1]) { k.at(s * .4, 1.15, back - .026, () => box(k, .1, .026, .008, { m: 'ink', b: 0 })); k.at(s * .56, 1.15, back - .02, () => box(k, .05, .05, .03, { b: 0 })) } }); pipe(k, [[.56, .955, back - .02], [-.56, .955, back - .02]], .01, 'main', 5)
  put(k, [.7, 1.05, z], B, () => { k.lathe([[.058, 0], [.058, .012], [.04, .014], [.036, .004], [0, .004]], { n: 16, hi: [1] }); rivets(k, [.047, .013, 0], [-.047, .013, 0], 2, [0, 1, 0], .008) }); tailBolted(k, back, { top: 1.17, y0: .68, y1: .85 })
}
/** The turning box of the M15A1 around its pivot, y = 0 on the deck: upright walls at the sides, slanting plates in front with their upper halves folded down outside (up: true leaves them standing), a low plate with a slot for the equilibrator, open behind. Returns the ids of its two side walls. */
export function box15(k, { up = false } = {}) {
  const ids = [], W = 1.12, F = .42, z0 = -1.06, z1 = .5, z2 = 1.08, T = 1.25, y0 = .06, H = .9, n = [z2 - z1, 0, W - F]
  k.plate([[W - .02, z1], [F, z2 - .01], [-F, z2 - .01], [-W + .02, z1], [-W + .02, -.86], [W - .02, -.86]], .04, { m: 'frame', b: .008, low: true }); k.lathe([[.5, -.02], [.5, .02], [.4, .02]], { m: 'frame', n: 18 })
  k.mirror(s => {
    ids.push(panel(k, [[W, T, z0], [W, .685, z0], [W, .685, z0 + .28], [W, y0, z0 + .44], [W, y0, z1], [W, T, z1]], { out: [1, 0, 0], hi: [5], th: .016 }).id)
    k.at(W - .03, T + .004, (z0 + z1) / 2, () => box(k, .07, .012, z1 - z0, { b: .003 })); rivets(k, [W, .12, z0 + .5], [W, .12, z1 - .06], 6, [1, 0, 0], .012); rivets(k, [W, 1.17, z0 + .06], [W, 1.17, z1 - .06], 7, [1, 0, 0], .012); rivets(k, [W, .3, z1 - .04], [W, 1.0, z1 - .04], 4, [1, 0, 0], .012); k.one(() => { for (let i = 0; i < 4; i++) k.at(W + .006, 1.06, z0 + .16 + i * .4, () => box(k, .02, .014, .07, { m: 'metal', b: 0 })) }); k.at(W + .012, .42, z1 - .1, () => box(k, .03, .07, .1, { b: .004 }))
    const at = (t, y, d = 0) => { const u = unit(n); return [lerp(W, F, t) + u[0] * d, y, lerp(z1, z2, t) + u[2] * d] }
    panel(k, [at(0, y0), at(0, H), at(1, H), at(1, y0)], { out: n, th: .016, hi: [1] }); rivets(k, at(.08, .12), at(.92, .12), 5, n, .012); rivets(k, at(.05, .24), at(.05, .8), 4, n, .012)
    // the upper half on its three hinges
    if (up) panel(k, [at(0, H + .01), at(0, T), at(.86, T), at(.95, T - .02), at(1, T - .09), at(1, H + .01)], { out: n, th: .014, hi: [1] }); else panel(k, [at(0, H, .035), at(0, H - .35, .05), at(.86, H - .35, .05), at(.95, H - .33, .05), at(1, H - .26, .047), at(1, H, .035)], { out: n, th: .014, hi: [0, 1, 2, 3, 4] })
    k.one(() => { for (const t of [.14, .5, .86]) put(k, at(t, H + (up ? 0 : .004), up ? .012 : .02), n, () => { box(k, .1, .03, .09, { b: 0 }) }) })
    const pt = at(1, y0); panel(k, [[F, y0, z2], [F, .43, z2], [.13, .43, z2], [.13, .16, z2], [0, .16, z2], [0, y0, z2]], { out: [0, 0, 1], th: .016 }); rivets(k, [pt[0] - .03, .1, z2], [pt[0] - .03, .38, z2], 3, [0, 0, 1], .012)
    // inside: boxes with clips for the 37 mm along the walls
    for (let i = 0; i < 4; i++) k.at(W - .085, .8, z0 + .24 + i * .355, () => { box(k, .12, .5, .34, { b: .008 }); k.at(-.02, .252, 0, () => pipe(k, [[0, 0, -.05], [0, .018, -.04], [0, .018, .04], [0, 0, .05]], .007, 'metal', 4)) }); k.at(...at(.42, .35, -.09), () => box(k, .1, .45, .34, { b: .01 }), [0, Math.atan2(n[0], n[2]) - PI / 2, 0])
  })
  return ids
}
/** What turns with the gun of the M54 mount but does not rise, around the pivot, y = 0 on the deck: base plate, two cheeks, gear cases with their long cranks, the equilibrator that looks out in front, two pan seats, the arms with the sight bar, the rail across the open back. T: where the trunnions are [y, z]. */
export function mountM54(k, [ty, tz]) {
  k.at(0, .1, 0, () => { k.lathe([[.45, 0], [.46, .006], [.46, .03], [.45, .036], [0, .036]], { n: 26, hi: [2] }); k.one(() => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.at(Math.sin(a) * .42, .036, Math.cos(a) * .42, () => k.lathe([[.012, 0], [0, .01]], { m: 'metal', n: 5 })) } }) }); const y = .136
  k.mirror(s => {
    panel(k, [[.15, y, -.3], [.15, y, .3], [.15, y + .2, .22], [.15, ty + .03, tz + .08], [.15, ty + .05, tz], [.15, ty + .02, tz - .07]], { out: [1, 0, 0], th: .03, hi: [2] }); k.at(.15, ty, tz, () => k.lathe([[.06, 0], [.06, .03], [.04, .045], [0, .045]], { axis: 'x', n: 14, hi: [1] }))
    k.at(.25, y + .13, -.06, () => box(k, .17, .26, .34, { b: .02 })); k.at(.337, y + .13, -.02, () => k.lathe([[.085, 0], [.085, .015], [.03, .02], [0, .02]], { axis: 'x', n: 16, hi: [1] }))
    k.at(.27, 0, tz, () => { k.lathe([[.05, y + .24], [.05, .56], [.065, .57], [.065, .62], [.04, .66], [0, .67]], { n: 12, hi: [3] }); pipe(k, [[.0, .6, 0], [.18, .6, 0]], .02, 'main', 7); beam(k, [.18, .61, 0], [.2, .36, .06], .02, .04, { m: 'metal' }); k.at(.2, .37, .06, () => k.lathe([[.017, 0], [.02, .06], [.017, .13], [0, .132]], { axis: 'x', m: 'trim', n: 8 })) })
    // the seats of the two men who point it
    const x = .6, z = -.5; pipe(k, [[x, .06, z + .16], [x, .3, z + .1], [x, .42, z]], .022, 'main', 7); k.at(x, .43, z, () => { panSeat(k); k.at(0, .24, -.2, () => box(k, .3, .13, .014, { b: .004 }), [-.15, 0, 0]); pipe(k, [[0, .0, -.1], [0, .06, -.21], [0, .2, -.22]], .013, 'main', 5) })
    // the arm of the sight bar with its round holes, the sights at its end
    panel(k, [[.16, .42, tz - .08], [.16, .36, tz - .2], [.16, .8, -.68], [.16, .9, -.64], [.16, .86, -.54]], { out: [1, 0, 0], th: .02 }); k.one(() => { for (const t of [.3, .55, .78]) put(k, [.161, lerp(.42, .84, t), lerp(tz - .13, -.61, t)], [1, 0, 0], () => k.lathe([[.026 + .012 * (1 - t), .001], [0, .002]], { m: 'ink', n: 10 })) })
    k.at(.74, .885, -.6, () => { box(k, .07, .07, .07, { m: 'frame', b: .012 }); k.lathe([[.018, .02], [.018, .2], [.024, .21], [.024, .25], [0, .25]], { axis: 'z', m: 'frame', n: 8 }); pipe(k, [[-.05, .05, 0], [-.05, .09, .04], [-.05, .1, .26]], .008, 'frame', 4); k.at(-.05, .1, .26, () => { k.lathe([[.052, -.006], [.062, -.006], [.062, .006], [.052, .006]], { axis: 'z', m: 'frame', n: 14 }); box(k, .11, .006, .006, { m: 'frame', b: 0 }); box(k, .006, .11, .006, { m: 'frame', b: 0 }) }) })
  })
  k.at(0, .95, -.62, () => k.lathe([[0, -.76], [.034, -.76], [.034, -.42], [.045, -.41], [.045, .41], [.034, .42], [.034, .76], [0, .76]], { axis: 'x', n: 12, hi: [2, 4] }))
  // the rail of tube across the open back, from wall to wall; two posts carry it, one near the middle and one on the right; low frames beside them
  pipe(k, [[1.1, 1.235, -1.03], [1.0, 1.25, -1.1], [.6, 1.262, -1.15], [0, 1.265, -1.165], [-.6, 1.262, -1.15], [-1.0, 1.25, -1.1], [-1.1, 1.235, -1.03]], .02, 'main', 7); for (const x of [.1, -.74]) { pipe(k, [[x, .05, -.8], [x, 1.25, Math.abs(x) > .5 ? -1.14 : -1.163]], .017, 'main', 6); k.at(x, .05, -.79, () => box(k, .07, .02, .07, { b: .003 })) }
  for (const x of [.0, -.56]) { for (const e of [1, -1]) k.at(x + e * .08, .17, -.76, () => box(k, .03, .25, .05, { b: .004 })); k.at(x, .285, -.76, () => box(k, .19, .03, .05, { b: .004 })) }
  // the third seat on its bent foot, the equilibrator
  k.at(0, .56, -.82, () => { panSeat(k); k.at(0, .2, -.21, () => box(k, .34, .15, .014, { b: .004 }), [-.12, 0, 0]); pipe(k, [[0, 0, -.1], [0, .05, -.22], [0, .17, -.23]], .013, 'main', 5); pipe(k, [[0, 0, 0], [0, -.3, .02], [0, -.36, .2], [0, -.38, .42]], .026, 'main', 7) })
  k.at(0, .36, .16, () => { k.lathe([[0, 0], [.05, 0], [.055, .02], [.055, .92], [.064, .93], [.064, .99], [.05, 1.0], [0, 1.0]], { axis: 'z', n: 14, hi: [4] }) }, [.12, 0, 0]); k.at(0, .3, .16, () => box(k, .26, .2, .16, { b: .02 }))
}
/** A seat of pressed steel, as on a tractor: a pan with holes. The man looks to +Z. */
const panSeat = k => { k.at(0, 0, 0, () => k.lathe([[.0, .0], [.1, .004], [.17, .03], [.2, .075], [.19, .078], [.16, .042], [.1, .018], [0, .014]], { m: 'frame', n: 16, hi: [3] }), [0, 0, 0], [1, 1, .9]); k.one(() => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.at(Math.sin(a) * .115, .024, Math.cos(a) * .1, () => k.lathe([[.016, .001], [0, .002]], { m: 'ink', n: 6 })) } }) }
/** The guns of the M54 mount around the trunnions, level along +Z: the 37 mm M1A2 above with its feed box, a clip of rounds and the loading handles, the two .50 below it with their round-topped chests outside. Returns the muzzles, the large one first. */
export function gunsM54(k) {
  const a = .03, mouth = [[0, a, 2.35]]
  k.moving('recoil', [0, a, 0], () => { k.lathe([[.058, .56], [.058, .62], [.052, .64], [.05, 1.3], [.055, 1.305], [.055, 1.35], [.044, 1.355], [.036, 2.34], [.034, 2.35], [.021, 2.35]], { axis: 'z', n: 16, hi: [6] }); k.lathe([[.021, 2.35], [.02, 2.2], [0, 2.2]], { axis: 'z', m: 'ink', n: 12 }); k.at(0, 0, 0, () => {}) })
  // the case of the gun in its cradle, the feed box with its lid on top, a clip on the tray at the left
  k.at(0, a - .01, .27, () => box(k, .19, .17, .7, { b: .018 })); k.at(0, a + .02, .6, () => k.lathe([[.085, -.05], [.09, -.04], [.09, .04], [.075, .05], [.05, .05]], { axis: 'z', n: 14, hi: [1] })); k.at(0, a + .12, .16, () => { box(k, .2, .1, .42, { b: .014 }); k.at(0, .055, 0, () => box(k, .21, .016, .43, { b: .004 })); k.at(-.07, .068, .1, () => box(k, .05, .014, .07, { m: 'metal', b: 0 })) }); k.at(0, a - .02, -.12, () => box(k, .15, .13, .12, { m: 'frame', b: .02 }))
  k.at(.26, a + .115, .22, () => { box(k, .34, .012, .24, { b: .003 }); for (let i = 0; i < 6; i++) k.at(-.12 + i * .05, .034, -.1, () => { k.lathe([[0, 0], [.021, 0], [.021, .2], [.017, .215]], { axis: 'z', m: 'glass', n: 8 }); k.lathe([[.018, .214], [.018, .25], [.008, .32], [0, .325]], { axis: 'z', m: 'ink', n: 8 }) }); k.at(0, .034, .02, () => box(k, .32, .05, .02, { m: 'metal', b: 0 })) })
  k.at(0, a + .1, .46, () => { for (const s of [1, -1]) beam(k, [s * .05, 0, 0], [s * .045, .26, -.05], .018, .05); k.at(0, .27, -.052, () => k.lathe([[0, -.06], [.02, -.06], [.02, .06], [0, .06]], { axis: 'x', m: 'metal', n: 8 })) })
  k.mirror(s => {
    k.at(.25, a - .15, .77, () => mounted50(k)); mouth.push([s * .25, a - .15, .77 + 1.13]); k.at(.25, a - .15, .47, () => { for (const x of [-.055, .055]) k.at(x, -.02, 0, () => box(k, .018, .17, .12, { b: .004 })); k.at(0, -.11, 0, () => box(k, .13, .03, .16, { b: .005 })) }); beam(k, [.08, a - .16, .47], [.25, a - .27, .47], .16, .04)
    k.at(.5, a - .42, .78, () => ammoChest(k, { h: .6, w: .32 })); k.at(.25, a - .25, 1.0, () => { box(k, .05, .1, .05, { b: 0 }); pipe(k, [[0, -.05, .02], [0, -.12, .09], [0, -.12, -.09], [0, -.05, -.02]], .008, 'metal', 4) }); beam(k, [.09, a + .02, .72], [.34, a + .02, .72], .05, .06); k.at(.33, a - .13, .74, () => box(k, .1, .06, .12, { b: .006 })); k.one(() => { for (let i = 0; i < 4; i++) k.at(.3 + i * .028, a - .092, .74, () => box(k, .016, .016, .11, { m: 'glass', b: 0 })) })
  })
  return mouth
}

// M15A1: a 37 mm gun with two .50 machine guns below it in a turning box of flat plates, open above and behind, on a flat deck. Autocar, October 1943 to February 1944. On the older M15 the machine guns stand above the large gun; here they hang below, and the upper halves of the slanting front plates fold down.
models['us-half-track-m15a1'] = {
  family: 'us-half-track', real: true, paint: { ...US, trim: '#98824a' }, paints: { su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us', at = v => v.map(x => x * M), P = [0, 1.2, -1.82], T = [.66, -.17]; halfTrackGear(rig, { springs: false, wheel: combatLight })
    rig.add('body', null, k => real(k, () => {
      nose(k, army, { number: '', fender: 'white', late: true }); cab(k, { plain: true, rails: true, flap: true, seats: [.5, -.5] }); deck15(k); k.at(0, .8, 2.585, () => ditchRoller(k, .74, { z: .26 })); gearOutside(k)
      kit(k, [-.96, 1.9, -.02], [0, 1, 0], () => aerial(k, 1.2))
    }))
    const tur = rig.node(null, at(P)), g = rig.node(tur, at([0, ...T]), [-.33, 0, 0]); rig.add('turret', tur, k => real(k, () => { const ids = box15(k, { up: true }); mountM54(k, T); if (army !== 'su') for (const [i, s] of [1, -1].entries()) kit(k, [s * 1.121, .66, -.3], [s, 0, 0], () => painted(k, ids[i], () => star(k, army, .222 * M))) }))
    rig.main = rig.add('main', g, k => { let r; real(k, () => { r = gunsM54(k) }); return { mouth: r.map(at) } })
    return { tur }
  },
}

// ================================================================ the 75 mm gun of 1897 on the M3
/** The shield M3 of the 75 mm half-track, y and z of the vehicle: a low roof with a ridge that falls to the front and both sides, upright sides, a front bent back to them; the slit for the sight in the left plate. */
export function shieldM3(k) {
  const R = (x, z) => 2.55 - Math.abs(x) * .118 - (z + .92) * .122, far = [0, 2.1, -3], W = .95, th = .012
  k.mirror(s => {
    panel(k, [[W, 2.0, -.92], [W, R(W, -.92), -.92], [W, R(W, -.46), -.46], [W, 2.0, -.37]], { out: [1, 0, 0], th, hi: [0] })
    // the slanting front plate, lower beside the gun than over the walls
    const P = (t, y) => { const x = W + (.25 - W) * t, z0 = -.46 + .34 * t; return [x, y, z0 + (R(x, z0) - y) * .21] }, t = (W - .64) / (W - .25), f = panel(k, [P(0, 2.0), P(0, R(W, -.46)), P(1, R(.25, -.12)), P(1, 1.78), P(t, 1.78), P(t, 2.0)], { from: far, th, hi: [1] })
    panel(k, [P(1, 1.78), P(1, R(.25, -.12)), [.165, R(.165, -.12), -.12], [.165, 1.84, .02], [.19, 1.78, .03]], { from: far, th })
    rivets(k, P(.97, 2.38), P(.97, 1.84), 5, f.n, .011); rivets(k, P(.03, 2.3), P(.03, 2.04), 3, f.n, .011)
    if (s > 0) for (const o of [1, -1]) put(k, P(.9, 2.22), f.n.map(x => x * o), () => k.at(0, o > 0 ? .001 : .014, 0, () => { box(k, .024, .004, .19, { m: 'ink', b: 0 }); for (const x of [-.022, .022]) k.at(x, .002, 0, () => box(k, .01, .008, .21, { b: 0 })) }))
    // the roof on this side, with a bay above the barrel; the strips that hold it inside
    panel(k, [[0, R(0, -.92), -.92], [W, R(W, -.92), -.92], [W, R(W, -.46), -.46], [.25, R(.25, -.12), -.12], [.165, R(.165, -.12), -.12], [.12, R(.12, -.24), -.24], [0, R(0, -.28), -.28]], { out: [0, 1, 0], th, hi: [0] })
    beam(k, [W - .03, R(W, -.9) - .035, -.9], [W - .03, R(W, -.48) - .035, -.48], .03, .03, { b: 0 }); beam(k, [W - .03, 2.04, -.43], [W - .03, 2.36, -.48], .03, .03, { b: 0 })
    // the stays: in front from the plate to the cradle, behind from its foot to the mount
    pipe(k, [[.62, 2.2, -.27], [.2, 1.99, .1]], .013, 'main', 6); pipe(k, [[.6, 1.84, -.3], [.17, 1.62, -.55]], .013, 'main', 6); for (const p of [[.62, 2.2, -.27], [.6, 1.84, -.28]]) put(k, p, f.n, () => k.lathe([[.026, 0], [.02, .016], [0, .018]], { n: 8 }))
  })
}
/** The foot of that gun: a box across the floor with 19 tubes for rounds that open to the rear (6, 7 and 6), a plate with cut corners on it and the four stays that hold the ring. y0, y1: its foot and its top. */
export function roundsBox(k, y0 = .77, y1 = 1.3, z = -.42) {
  k.at(0, 0, z, () => {
    k.at(0, y1 - .013, 0, () => k.at(0, 0, 0, () => k.plate([[-.5, -.2], [-.4, -.37], [.4, -.37], [.5, -.2], [.5, .3], [.4, .4], [-.4, .4], [-.5, .3]], .026, { b: .006 })))
    k.mirror(() => { k.at(.4, (y0 + y1) / 2, 0, () => box(k, .02, y1 - y0, .68, { b: 0 })); beam(k, [.44, y1 - .02, -.22], [.41, y0 + .2, -.22], .1, .02, { b: 0 }) }); k.at(0, (y0 + y1) / 2, .2, () => box(k, .8, y1 - y0, .25, { b: .01 })); k.at(0, (y0 + y1) / 2 - .02, -.1, () => box(k, .78, y1 - y0 - .05, .02, { m: 'ink', b: 0 }))
    k.one(() => { for (const [r, n] of [6, 7, 6].entries()) for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * .105, y1 - .095 - r * .097, -.33, () => { k.lathe([[.047, .2], [.047, -.02], [.04, -.02]], { axis: 'z', n: 10 }); k.lathe([[.041, .012], [0, .012]], { axis: 'z', m: (i * 3 + r) % 5 ? 'trim' : 'ink', n: 10 }); k.at(0, -.05, -.015, () => box(k, .02, .016, .03, { b: 0 })) }) })
    // channels that rise from the corners behind to the two posts in front, a tube between the posts
    k.mirror(() => { beam(k, [.42, y1 + .03, -.27], [.36, y1 + .27, .2], .11, .03, { b: .004 }); k.at(.36, y1, .27, () => { k.lathe([[.085, 0], [.085, .02], [.05, .03], [.05, .26], [.062, .27], [.062, .32], [.03, .335], [0, .335]], { n: 12, hi: [1, 5] }) }); k.at(.42, y1 + .03, -.27, () => box(k, .15, .02, .1, { b: .004 })); k.bolts([[.37, y1 + .04, -.29], [.47, y1 + .04, -.29]], .012) })
    k.at(-.36, y1 + .17, .27, () => k.rod(.04, .72, { axis: 'x', n: 10 })); k.lathe([[.29, y1 + .012], [.29, y1 + .03], [.24, y1 + .032], [.24, y1 + .014]], { n: 20, hi: [1] })
  })
}
/** What turns on it: the block with its slanting cover behind, two cheeks with the bearings, the handwheels (two left, one right). T: [y, z] of the trunnions. */
export function mountM5(k, [ty, tz], y0 = 1.33) {
  k.loft([{ y: y0, p: [[-.16, -.3], [.16, -.3], [.16, .16], [-.16, .16]] }, { y: 1.62, p: [[-.15, -.24], [.15, -.24], [.15, .2], [-.15, .2]] }, { y: 1.8, p: [[-.145, -.2], [.145, -.2], [.145, .2], [-.145, .2]] }].map(r => ({ ...r, p: r.p.map(([x, z]) => [x, z - .42]) })), {})
  k.at(0, 1.755, -.645, () => k.rod(.05, .3, { axis: 'x', n: 12 }).at(0, 0, 0, () => {})); k.at(-.15, 1.755, -.645, () => k.lathe([[0, 0], [.05, 0], [.05, .3], [0, .3]], { axis: 'x', n: 12 })); k.at(0, 1.62, -.672, () => box(k, .025, .24, .02, { m: 'ink', b: 0 }), [.1, 0, 0]); k.one(() => { for (const x of [-.13, .13]) for (const y of [1.38, 1.55, 1.69]) k.at(x, y, -.645 - (1.8 - y) * .2, () => k.lathe([[.016, 0], [.01, -.012], [0, -.014]], { axis: 'z', m: 'metal', n: 6 })) })
  k.mirror(s => {
    panel(k, [[.19, 1.5, -.5], [.19, 1.7, -.6], [.19, 1.84, -.58], [.19, 1.95, tz - .09], [.19, ty + .02, tz - .11], [.19, ty + .09, tz - .07], [.19, ty + .11, tz], [.19, ty + .08, tz + .08], [.19, 1.94, -.3], [.19, 1.84, -.16], [.19, 1.5, -.2]], { out: [1, 0, 0], th: .035, hi: [3, 4, 5, 6, 7] })
    k.at(.19, ty, tz, () => k.lathe([[.1, 0], [.1, .02], [.075, .022], [.07, .05], [.03, .052], [.028, .09], [0, .09]], { axis: 'x', n: 14, hi: [1, 3] })); panel(k, [[.192, 1.83, -.3], [.192, 1.95, -.42], [.192, 1.9, -.5], [.192, 1.8, -.47]], { out: [1, 0, 0], th: .003, m: 'frame' })
    if (s < 0) { k.at(.17, 1.72, -.5, () => k.rod(.07, .12, { axis: 'x', n: 14 })); k.at(.15, 1.74, -.69, () => k.rod(.045, .1, { axis: 'x', n: 12 })); k.at(.36, 1.74, -.69, () => k.at(0, 0, 0, () => handWheel(k, .1, 'main', 4), [0, 0, -PI / 2])); k.at(.3, 1.74, -.69, () => k.rod(.014, .07, { axis: 'x', n: 6 })) }
    else { k.at(.27, 1.69, -.8, () => handWheel(k, .1, 'main', 4), [-PI / 2, 0, 0]); k.at(.17, 1.69, -.72, () => box(k, .2, .05, .05, { b: .01 })); k.at(.43, 1.75, -.64, () => handWheel(k, .1, 'main', 4), [0, 0, -PI / 2]); k.at(.19, 1.75, -.64, () => k.rod(.018, .22, { axis: 'x', n: 6 })) }
  })
  // the sight on its bracket at the left bearing; it looks through the slit
  k.at(.265, ty + .03, tz + .02, () => { box(k, .05, .05, .12, { m: 'frame', b: .01 }); beam(k, [0, 0, 0], [.045, .13, .03], .025, .04, { m: 'frame' }); k.at(.05, .15, -.1, () => k.lathe([[0, 0], [.02, 0], [.024, .03], [.018, .05], [.018, .27], [.026, .28], [.026, .33], [0, .33]], { axis: 'z', m: 'frame', n: 10, hi: [5] })) })
}
/** The gun M1897A4 and its cradle around the trunnions, level along +Z: barrel in steps, the two rails it slides on, the trough with the recoil cylinders, the screw breech with its lever, the plate with holes that guards the gunner. */
export function gunM1897(k) {
  const o = .55 // z 0 of the trunnions in numbers of the vehicle
  k.moving('recoil', [0, 0, 0], () => {
    const z = v => v + o; ringed(k, [[0, z(-.975)], [.13, z(-.975)], [.15, z(-.955)], [.15, z(-.72)], [.138, z(-.7)], [.136, z(-.4)], [.112, z(-.04)], [.102, z(.19)], [.096, z(.2)], [.089, z(.62)], [.084, z(.63)], [.081, z(1.1)], [.097, z(1.11)], [.097, z(1.18)], [.074, z(1.19)], [.063, z(1.7)], [.066, z(1.72)], [.066, z(1.74)], [.0375, z(1.74)], [.0355, z(1.55)], [0, z(1.55)]], [], { m: 'main', n: 18 })
    k.at(0, 0, z(1.56), () => k.lathe([[.037, .175], [0, .17]].reverse(), { axis: 'z', m: 'ink', n: 14 }))
    // the breech: the turning disc off the middle, the lever across it, the grip
    k.at(0, 0, z(-.975), () => { k.lathe([[0, -.03], [.085, -.03], [.1, -.02], [.1, 0]], { axis: 'z', n: 18, hi: [1] }); k.at(-.01, .02, -.031, () => k.lathe([[0, -.002], [.045, -.002], [.045, 0]], { axis: 'z', m: 'frame', n: 14 })); beam(k, [.1, .13, -.05], [-.06, -.1, -.06], .035, .03, { up: [0, 0, 1] }); k.at(.1, .13, -.05, () => k.lathe([[0, -.03], [.03, -.03], [.03, .03], [0, .03]], { axis: 'z', n: 10 })); k.at(-.06, -.1, -.07, () => k.lathe([[0, -.09], [.02, -.09], [.02, 0], [0, 0]], { axis: 'z', m: 'metal', n: 10 })) })
    for (const s of [1, -1]) k.at(s * .105, -.07, z(.43), () => box(k, .03, .045, 1.5, { b: .006 })); k.at(0, -.1, z(1.14), () => box(k, .2, .06, .09, { b: .012 }))
  })
  // the cradle
  k.at(0, -.115, .78, () => box(k, .27, .05, 1.72, { b: .01 })); for (const s of [1, -1]) { k.at(s * .125, -.105, 1.62, () => box(k, .05, .05, .22, { m: 'metal', b: .008 })); k.at(s * .15, -.09, .45, () => box(k, .05, .09, .14, { b: .01 })) }
  const Q = (w, v, y) => [[-w, -.14, y[0]], [w, -.14, y[0]], [v, -.3, y[1]], [-v, -.3, y[1]]]
  const A = Q(.125, .07, [-.02, .05]), B = Q(.125, .07, [1.5, 1.36]); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) panel(k, [A[i], A[j], B[j], B[i]], { from: [0, -.22, .7], th: .01 }); panel(k, A, { out: [0, 0, -1], th: .01 }); panel(k, B, { out: [0, 0, 1], th: .01 })
  put(k, [0, -.225, 1.43], [0, -.66, .75], () => k.lathe([[.06, 0], [.06, .012], [.045, .016], [0, .016]], { n: 14, hi: [1] }), [0, 1, 0]); rivets(k, [.1, -.215, .1], [.1, -.215, 1.35], 8, [1, -.34, 0], .008); rivets(k, [-.1, -.215, .1], [-.1, -.215, 1.35], 8, [-1, -.34, 0], .008)
  k.at(0, 0, 0, () => { for (const s of [1, -1]) { k.at(s * .145, -.06, .0, () => box(k, .05, .18, .26, { b: .012 })) } })
  // the guard: five rows of six holes
  k.at(.205, -.0, -.43, () => { const c = .03, a = .15, b = .125; k.at(0, 0, 0, () => k.at(0, 0, 0, () => { k.plate([[-b + c, -a], [b - c, -a], [b, -a + c], [b, a - c], [b - c, a], [-b + c, a], [-b, a - c], [-b, -a + c]], .012, { b: .003, low: true }); k.one(() => { for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) for (const y of [-.0006, .0126]) k.at(-.088 + i * .044, y, -.115 + j * .046, () => k.lathe(y > 0 ? [[.014, 0], [0, .0006]] : [[0, -.0006], [.014, 0]], { m: 'ink', n: 7 })) }) }, [0, 0, -PI / 2])); pipe(k, [[-.01, .1, .14], [-.02, .1, .24], [-.03, .04, .36]], .013, 'main', 6); pipe(k, [[-.01, -.1, .14], [-.02, -.1, .3]], .013, 'main', 6) })
}
/** The box behind the gun: the lidded floor over the rounds, a tank in each corner behind, chests on the walls, a can beside each tank, the seat folded at the door, the cleaning staffs on top of the walls and the two chests outside beside the door. */
function bed75(k) {
  k.at(0, .96, -2.16, () => box(k, 1.07, .38, 1.37, { b: .006 })); const top = 1.155, n = [0, 1, 0]
  for (const [a, b] of [[[.53, -2.16], [-.53, -2.16]], [[.17, -2.84], [.17, -2.16]], [[-.19, -2.84], [-.19, -2.16]], [[-.1, -2.16], [-.1, -1.48]], [[.0, -2.5], [.17, -2.5]], [[.0, -2.84], [.0, -2.16]]]) seam(k, [a[0], top, a[1]], [b[0], top, b[1]], n, .01)
  k.one(() => { for (const [x, z] of [[.28, -2.45], [.02, -1.8], [-.17, -1.8], [-.29, -2.5]]) k.at(x, top, z, () => pipe(k, [[-.05, 0, 0], [-.05, .025, .01], [.05, .025, .01], [.05, 0, 0]], .008, 'metal', 4)); for (const [x, z] of [[.5, -2.65], [.5, -2.28], [-.5, -2.65], [-.5, -2.28], [.5, -2.0], [.5, -1.6], [-.5, -2.0], [-.5, -1.6]]) k.at(x, top + .004, z, () => box(k, .05, .012, .1, { b: 0 })) })
  k.one(() => { for (let i = 0; i < 9; i++) k.at(-.48 + i * .12, .785, -1.16, () => box(k, .09, .03, .6, { m: 'trim', b: 0 })) })
  k.mirror(s => {
    k.at(.775, 1.5, -2.52, () => { box(k, .34, .84, .68, { b: .02 }); k.at(-.08, .425, .18, () => k.lathe([[.06, 0], [.06, .012], [.04, .015], [.04, .035], [0, .038]], { n: 12, hi: [3] })); k.at(.1, .425, .24, () => k.lathe([[.03, 0], [.03, .03], [0, .034]], { n: 10 })) }); k.at(.775, 1.07, -2.52, () => box(k, .36, .05, .7, { m: 'frame', b: 0 }))
    kit(k, [.78, 1.05, -2.0], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .95); k.at(.885, 1.72, -1.5, () => { box(k, .13, .3, .46, { b: .01 }); k.at(-.067, .09, 0, () => box(k, .006, .01, .44, { m: 'ink', b: 0 })) }); k.at(.84, 1.046, -1.2, () => pack(k, .5, .26, .2), [0, PI / 2, 0])
    // two staffs for the barrel side by side on the wall, a knob at each end
    for (const x of [.945, .905]) pipe(k, [[x, 2.05, -2.52], [x, 2.05, -1.16]], .014, 'main', 6); for (const z of [-1.18, -2.5]) k.at(.93, 2.02, z, () => { box(k, .1, .05, .05, { b: .006 }); k.at(.01, .045, 0, () => k.lathe([[0, -.03], [.03, -.03], [.03, .03], [0, .03]], { axis: 'z', n: 8 })) })
    const w = s > 0 ? .4 : .5; k.at(.91 - w / 2, 1.4, -3.06, () => { box(k, w, .6, .26, { b: .006 }); k.at(0, .303, 0, () => box(k, w + .016, .012, .276, { b: 0 })); k.at(0, .1, -.133, () => box(k, .05, .07, .012, { m: 'metal', b: 0 })); k.one(() => { for (const x of [-.3, .3]) k.at(x * w, .29, .13, () => box(k, .07, .03, .03, { b: 0 })) }) })
  })
  // the seat against the door, its back above it
  k.at(0, 1.42, -2.87, () => box(k, .36, .3, .06, { m: 'trim', b: .02 })); k.at(0, 1.1, -2.82, () => box(k, .36, .07, .1, { m: 'trim', b: .02 }))
  // a pail hung on its side under the right chest
  k.at(-.72, .93, -3.06, () => { k.lathe([[0, .2], [.1, .2], [.125, -.16], [.135, -.165], [.135, -.19], [.122, -.19]], { axis: 'x', m: 'metal', n: 16, hi: [3] }); k.lathe([[.12, -.17], [0, -.16]].reverse(), { axis: 'x', m: 'frame', n: 16 }) })
}
// 75 mm GMC M3: the French gun of 1897 in a half-track, as in the official photographs of 1942 and as the tank destroyers had it in Tunisia and Sicily. A low shield with a bent front and a roof stands over the gun; the barrel reaches over the cab, whose windscreen is taken out and its plate laid on the hood; chests on both sides of the rear door.
models['us-half-track-m3-75mm-gmc'] = {
  family: 'us-half-track', real: true, paint: { ...US, trim: '#98824a' }, paints: { uk: { main: '#525a38' } },
  build(rig, u) {
    const army = u.army ?? 'us', at = v => v.map(x => x * M), T = [2.08, -.55]; halfTrackGear(rig, { wheel: combatLight })
    rig.add('body', null, k => real(k, () => {
      const top = nose(k, army, { number: '', mirror: true, starR: .43 }); cab(k, { plain: true, rails: true, seats: [.5, -.5], screen: false }); const walls = bed(k, { army, racks: false, stowage: false, inside: false, joint: false }); k.at(0, .8, 2.585, () => ditchRoller(k, .74, { z: .26 })); toolsLeft(k, { spike: .16 }); bed75(k); roundsBox(k)
      if (army !== 'su') kit(k, [0, 1.13, 2.33], [0, .25, 1], () => star(k, army, .2 * M)) // on the slats too
      // the plate for the windscreen in two wings on the hood, with a bay for the barrel between them
      k.mirror(() => put(k, [.45, hoodY(.95) + .035, .95], top, () => { box(k, .62, .014, .33, { b: .004 }); k.at(0, .008, .03, () => box(k, .2, .006, .05, { m: 'ink', b: 0 })); for (const x of [-.24, .24]) k.at(x, .0, -.15, () => box(k, .07, .035, .05, { b: .006 })); k.at(.18, .02, .06, () => box(k, .1, .03, .03, { m: 'metal', b: .004 })) }))
      // the lock for the barrel on the cowl
      k.at(0, 1.7, .62, () => { box(k, .2, .2, .1, { b: .012 }); for (const s of [1, -1]) k.at(s * .08, .12, 0, () => box(k, .03, .1, .08, { b: .006 })); k.bolts([[-.06, .0, -.05], [.06, .0, -.05], [-.06, -.06, -.05], [.06, -.06, -.05]], .012, { dir: 'z' }) })
      for (const [i, s] of [1, -1].entries()) kit(k, [s * .981, 1.52, -1.52], [s, 0, 0], () => painted(k, walls[i], () => star(k, army, .3 * M)))
    }))
    const tur = rig.node(null, at([0, T[0], -.42])), e = rig.node(tur, at([0, 0, T[1] + .42])); rig.add('turret', tur, k => real(k, () => k.at(0, -T[0], .42, () => { shieldM3(k); mountM5(k, T) })))
    const g = rig.add('main', e, k => real(k, () => gunM1897(k))); rig.main = { ...g, mouth: [at([0, 0, 1.74 - T[1]])] }
    return { tur }
  },
}

// ================================================================ the ambulance
/** Pick and shovel on the left side of the cab as the photographs of 1942 show them: the pick above with its handle to the rear, one point of its head upright, below it the short shovel with its blade forward in a deep round holder; on the right the box for tools. spike: how far that point stands up (less below a can). */
export const toolsLeft = (k, { spike = .31 } = {}) => {
  put(k, [CX(.6) + .008, .745, .6], [1, 0, .19], () => { // X down, Y out of the wall, Z forward
    const row = (z, a, b, o = 0) => Array.from({ length: 9 }, (_, i) => [.02 - Math.cos(i / 8 * PI) * (a + o), -.03 + Math.sin(i / 8 * PI) * (b + .01 + o), z]), up = (x, a, b, z) => [[x, .035 - a, z - b], [x, .035 + a, z - b], [x, .035 + a, z + b], [x, .035 - a, z + b]]
    skin(k, [row(.655, .055, .035), row(.62, .092, .082), row(.56, .116, .122), row(.49, .124, .135), row(.415, .122, .125)]); skin(k, [row(.51, .124, .135, .007), row(.475, .124, .135, .007)]); skin(k, [row(.417, .1, .1), row(.411, .1, .1)], { m: 'ink' })
    pipe(k, [[.012, .05, .45], [-.005, .05, -.2]], .0165, 'trim', 7); pipe(k, [[-.005, .05, -.19], [-.045, .05, -.235], [-.055, .05, -.3], [.045, .05, -.3], [.035, .05, -.235], [-.005, .05, -.19]], .013, 'trim', 6); k.at(-.002, .03, .08, () => box(k, .055, .06, .035, { m: 'metal', b: .005 }))
    k.at(-.125, .035, 0, () => k.lathe([[0, -.47], [.021, -.465], [.018, -.3], [.019, .1], [.024, .3], [.03, .345], [.03, .42], [0, .425]], { axis: 'z', m: 'trim', n: 8 })); k.one(() => { for (const z of [-.37, .06]) k.at(-.125, .025, z, () => box(k, .06, .06, .035, { m: 'metal', b: .005 })) })
    skin(k, [up(-.125 - spike, .004, .005, .37), up(-.125 - spike * .4, .014, .02, .385), up(-.15, .022, .034, .385), up(-.1, .022, .034, .385), up(.05, .014, .02, .375)], { m: 'frame' })
  }, [-.19, 0, 1])
  k.at(-.8, .71, .84, () => { box(k, .33, .37, .68, { b: .012 }); k.at(-.167, .1, 0, () => box(k, .01, .012, .64, { m: 'ink', b: 0 })) })
}
/** The tarpaulin over three bows, from the top of the windscreen to the rear wall: flat over the cab, its sides strapped down over the walls. back: where the box ends. */
export function coverOver(k, { back = Z[0], m = 'trim' } = {}) {
  // across at z: [x, y] from the lower edge to the middle
  const S = [
    [.6, [.79, 1.975], [.785, 1.99], [.72, 2.0], [.4, 2.005], 2.007], [.32, [.845, 1.965], [.835, 1.99], [.765, 2.06], [.45, 2.1], 2.105], [.02, [.935, 1.955], [.925, 2.01], [.85, 2.13], [.52, 2.19], 2.2],
    [-.02, [1.0, 1.83], [.99, 2.0], [.875, 2.16], [.54, 2.21], 2.22], [-.245, [1.0, 1.815], [.99, 2.0], [.915, 2.19], [.6, 2.265], 2.28], [-.8, [1.0, 1.825], [.985, 2.0], [.885, 2.19], [.6, 2.28], 2.295], [-1.42, [1.0, 1.815], [.99, 2.01], [.935, 2.26], [.62, 2.365], 2.385],
    [-2.1, [1.0, 1.825], [.985, 2.01], [.9, 2.235], [.62, 2.33], 2.345], [back + .03, [1.0, 1.815], [.99, 2.01], [.935, 2.24], [.62, 2.34], 2.355]]
  const row = ([z, ...P]) => { const c = P.pop(); return [...P.map(([x, y]) => [x, y, z]), [0, c, z], ...[...P].reverse().map(([x, y]) => [-x, y, z])] }, L = S.map(row)
  k.one(() => { pressed(k, L.slice(0, 3), { th: .012, m }); pressed(k, L.slice(3), { th: .012, m }); pressed(k, L.slice(2, 4), { th: .012, m }) })
  // the bows under it, and the end that hangs down behind
  for (const i of [4, 6, 8]) pipe(k, L[i].slice(1, -1).map(([x, y, z]) => [x * 1.003, y + .004, z]), .011, m, 5)
  const e = L[8], low = e.map(([x]) => [x, 1.82, back - .055]), mid = e.map((p, i) => [p[0], lerp(p[1], 1.82, .5), back - .012 - (i % 2 ? .012 : 0)]); pressed(k, [e, mid, low], { th: .012, up: [0, 0, -1], m }); for (const x of [.34, -.34]) beam(k, [x, 2.3, back - .0], [x, 1.83, back - .06], .016, .012, { m, b: 0 })
  // white straps: eight across the windscreen, eight down each side, pairs across the two joints
  const strap = (at, n, l = .11) => put(k, at, n, () => { box(k, .032, .014, l, { m: 'accent', b: 0 }); k.at(0, .012, -l * .2, () => box(k, .046, .012, .035, { m: 'metal', b: 0 })) })
  k.one(() => { for (let i = 0; i < 8; i++) strap([-.72 + i * .206, 1.985, .625], [0, .5, .9], .07) })
  k.mirror(() => { k.one(() => { for (const z of [-.08, -.235, -.46, -1.14, -1.79, -2.46, -2.69, -2.87]) strap([1.008, 1.79, z], [1, 0, 0]) }); for (const z of [-.33, -2.63]) { seam(k, [.993, 2.0, z], [1.0, 1.83, z], [1, .05, 0], .008); seam(k, [.99, 2.0, z], [.935, 2.18, z], [1, .35, 0], .008); k.one(() => { for (const [y, x] of [[2.14, .955], [1.9, 1.002]]) k.at(x, y, z, () => box(k, .012, .03, .13, { m: 'accent', b: 0 }), [0, 0, y > 2 ? .35 : 0]) }) } })
  return L
}
/** The badge of the medical service: a winged staff with two snakes, h high. */
const medical = (k, h, on) => painted(k, on, () => k.one(() => { const u = h / 10, line = (...P) => { for (let i = 0; i + 1 < P.length; i++) beam(k, [P[i][0] * u, .004, P[i][1] * u], [P[i + 1][0] * u, .004, P[i + 1][1] * u], u * .55, .002, { m: 'accent', b: 0 }) }; line([0, -5], [0, 5]); for (const s of [1, -1]) { line([0, 4], [s * 3.6, 3.6]); line([0, 3.2], [s * 2.8, 2.7]); line([0, 2.4], [s * 1.8, 1.9]); line([0, 2.2], [s * 1.5, 1.1], [0, 0], [-s * 1.2, -1], [0, -2], [s * .8, -2.8], [0, -3.6]) } }))
// M3 half-track as an ambulance: W-4028218 in the desert of California, 1942. A tarpaulin on three bows from the windscreen back, red crosses on white over the whole hood and the whole height of the walls, AMBULANCE on the closed plate before the glass, no guns, no mine racks, cans on the let-down shelves behind.
models['us-half-track-m3-ambulance'] = {
  family: 'us-half-track', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' } },
  build(rig) {
    halfTrackGear(rig)
    const g = rig.add('body', null, k => real(k, () => {
      const field = (id, P, n, m, d) => painted(k, id, () => panel(k, P.map(p => p.map((v, q) => v + n[q] * d)), { out: n, th: .002, m, inner: null }))
      const plus = (c, r, w, at) => { const o = [[-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w]]; return o.map(([a, b]) => at(c[0] + a, c[1] + b)) }
      nose(k, 'us', { number: '', cans: false,
        signs: (k, id, at, n) => { put(k, at(1.33, 1.42), n, () => words(k, 'U.S.A', .1, { on: id, m: 'metal', w: .016 })); put(k, at(1.47, 1.275), n, () => words(k, 'W-4028218', .1, { on: id, m: 'metal', wide: .44, w: .016 })) },
        top: (k, id, n) => { const at = (x, z) => [x, hoodY(z), z]; field(id, [at(.42, 2.12), at(.795, .75), at(-.795, .75), at(-.42, 2.12)], n, 'accent', .003); field(id, plus([0, 1.42], .47, .15, at), n, 'panel', .005) } })
      cab(k, { plain: true, screen: false }); const walls = bed(k, { army: 'su', racks: false, stowage: false, inside: false, joint: false }); k.at(0, .8, 2.585, () => ditchRoller(k, .74, { z: .26 })); toolsLeft(k)
      put(k, [.62, .8, 2.588], [0, 0, 1], () => { box(k, .29, .006, .135, { m: 'frame', b: 0 }); const on = k.piece; k.at(0, .002, 0, () => words(k, 'MD -2', .095, { on, wide: .4, w: .019 })) }) // on its dark field outside the spring of the roller
      // the plate shut before the glass: hinges above, two slots with their sliding covers, the word between two crosses
      const P = (x, t, d = 0) => [x, lerp(1.625, 1.995, t) + d * .44, lerp(.775, .6, t) + d * .9], sh = panel(k, [P(.795, 0), P(.772, 1), P(-.772, 1), P(-.795, 0)], { out: [0, .4, 1], th: .016, hi: [1] }), n = sh.n
      for (const s of [1, -1]) { put(k, P(s * .5, .42, .004), n, () => { box(k, .17, .01, .09, { m: 'ink', b: 0 }); k.at(0, .004, .1, () => box(k, .18, .014, .1, { b: .004 })); for (const e of [1, -1]) k.at(e * .1, .006, .05, () => box(k, .018, .02, .24, { b: 0 })) }) } k.one(() => { for (const x of [-.68, 0, .68]) put(k, P(x, .9, .004), n, () => box(k, .08, .014, .06, { b: 0 })) })
      put(k, P(0, .52), n, () => { words(k, 'AMBULANCE', .062, { on: sh.id, wide: .45 }); for (const x of [-.27, .27]) k.at(x, 0, 0, () => painted(k, sh.id, () => k.one(() => { for (const [l, w, y, m] of [[.116, .054, .004, 'accent'], [.084, .022, .0065, 'panel']]) { begin(k, m); for (const [a, b] of [[l, w], [w, l]]) k.quad([-a / 2, y, b / 2], [a / 2, y, b / 2], [a / 2, y, -b / 2], [-a / 2, y, -b / 2], [0, 1, 0]) } }))) })
      // the upper halves of the doors shut, with the cover of their slit
      k.mirror(() => { const at = (z, y, d = 0) => [CX(z) - (y - 1.6) * .03 + d, y, z], q = panel(k, [at(.05, 1.605), at(.05, 1.965), at(.56, 1.965), at(.7, 1.64), at(.7, 1.605)], { out: CN, th: .018 }); panel(k, [at(.16, 1.7, .012), at(.16, 1.9, .012), at(.46, 1.93, .012), at(.46, 1.72, .012)], { out: CN, th: .012 }); seam(k, at(.13, 1.96, .002), at(.13, 1.63, .002), q.n, .008); for (const z of [.16, .46]) k.at(...at(z, 1.6, .02), () => box(k, .03, .09, .07, { b: .005 })) })
      // a cloth rolled up across the cowl in two straps
      k.at(-.78, 1.655, .86, () => k.lathe([[0, 0], [.04, 0], [.052, .03], [.055, .4], [.05, .8], [.056, 1.2], [.052, 1.53], [.04, 1.56], [0, 1.56]], { axis: 'x', m: 'trim', n: 9, soft: true })); k.one(() => { for (const x of [-.4, .42]) k.at(x, 1.657, .86, () => k.lathe([[.06, -.02], [.06, .02]], { axis: 'x', m: 'frame', n: 9 })) })
      // the walls: a white field as high as the wall, the cross on it, the badge and the words of the service
      for (const [i, s] of [1, -1].entries()) {
        const n = [s, 0, 0], at = (z, y) => [s * .98, y, z]; field(walls[i], [at(-1.24, 1.125), at(-1.24, 1.83), at(-1.93, 1.83), at(-1.93, 1.125)], n, 'accent', .004); field(walls[i], plus([-1.585, 1.475], .24, .08, at), n, 'panel', .007)
        put(k, [s * .981, 1.55, -.32], n, () => medical(k, .2, walls[i])); put(k, [s * .981, 1.395, -.32], n, () => words(k, 'UNITED STATES', .04, { on: walls[i], wide: .36 })); put(k, [s * .981, 1.34, -.32], n, () => words(k, 'ARMY', .04, { on: walls[i], wide: .36 }))
      }
      coverOver(k)
      // behind: a shelf let down on struts on each side of the door, two cans strapped on each
      k.mirror(() => { const z = Z[0] - .03, e = z - .38; for (const x of [.38, 1.0]) { beam(k, [x, 1.13, z], [x, 1.13, e], .04, .03); beam(k, [x, 1.12, e + .03], [x, .8, z], .03, .02) } for (const q of [z - .02, e]) beam(k, [.36, 1.13, q], [1.02, 1.13, q], .04, .03); k.one(() => { for (const q of [.12, .21, .3]) k.at(.69, 1.13, z - q, () => box(k, .6, .014, .04, { b: 0 })) }); for (const x of [.54, .84]) kit(k, [x, 1.145, z - .19], [0, 1, 0], () => jerrycan(k), [1, 0, 0]); beam(k, [.44, 1.42, z - .37], [.94, 1.42, z - .37], .012, .03, { m: 'trim', b: 0 }) })
    }))
    rig.main = { ...g, mouth: [[0, 1.2 * M, 1.6 * M]] }; return {}
  },
}
