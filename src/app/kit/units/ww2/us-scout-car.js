// The White scout car: an open armoured box on four truck wheels, whose nose and doors the half-tracks took over.
import { cross, lerp, skin, sub } from '../../forms.js'
import { aerial, begin, jerrycan, tool, wrapMark } from './armour.js'
import { M, axle, beam, box, browning50, chassis, dashboard, ditchRoller, headlamp, kit, leafSpring, pack, painted, panel, pipe, put, real, rivets, roll, seam, steeringWheel, stencil, towHook, windscreen } from './rolling.js'
import { serial } from './uk-cromwell.js'
import { combatLight, frontWheel, lateLamp, pressed } from './us-half-track.js'
import { browning1917, caliber30Box } from './us-mg-browning.js'

export const models = {}
/** The rear wheel: like the front one, but the hub is flat, with its bolts in a shallow hollow. */
const rearWheel = (k, r, w) => frontWheel(k, r, w, { n: 18, driven: false })
const PI = Math.PI, US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
/** A star painted flat on a wall. */
const star = (k, army, r) => k.at(0, -.034, 0, () => wrapMark(k, army, r))
// Places along the car, in metres: the radiator, the joint of the cowl, the back of the doors, the back wall; the two axles.
const RAD = 1.87, COWL = .82, DOOR = -.41, BACK = -2.57, FRONT = 1.8, REAR = -1.53
/** Half the width of the hood and the cab at z: a wedge from the radiator to the doors. */
const HX = z => (z > RAD ? .43 : z > COWL ? lerp(.728, .43, (z - COWL) / (RAD - COWL)) : lerp(.98, .728, (z - DOOR) / (COWL - DOOR)))
const HN = [1, 0, (.728 - .43) / (RAD - COWL)], CN = [1, 0, (.98 - .728) / (COWL - DOOR)], hoodY = z => 1.33 + (RAD - z) * .1375, SILL = hoodY(.51)
/** The upper edge of the body behind the doors: high at its front corner, then a hollow curve down to the back. */
const EDGE = [[DOOR, 1.75], [-.52, 1.7], [-.66, 1.65], [-.82, 1.61], [-1.0, 1.58], [-1.22, 1.557], [-1.6, 1.545], [BACK, 1.53]]
const edgeAt = z => { for (let i = 1; i < EDGE.length; i++) if (z >= EDGE[i][0]) { const [a, b] = [EDGE[i - 1], EDGE[i]]; return lerp(b[1], a[1], Math.min(1, (z - b[0]) / (a[0] - b[0]))) } return EDGE.at(-1)[1] }

/** Cuts a shape of [u, v] to the band v0 to v1. */
const cut = (P, v0, v1) => [[1, v0], [-1, -v1]].reduce((Q, [s, c]) => { const out = []; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], da = a[1] * s - c, db = b[1] * s - c; if (da >= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]) } }); return out }, P)
/** Armoured shutters before a radiator, swung open, each hinged at its upper edge: w wide and h high in a frame that leans back by lean (m), its foot at y = 0. army: paints a star of radius r across them, null for none. */
export function shutters(k, w, h, { lean = .27, n = 4, open = .7, army = null, r = .25, side = .06, top = .085, low = .035 } = {}) {
  const l = Math.hypot(h, lean), U = [0, h / l, -lean / l], N = [0, lean / l, h / l], at = (x, t, d = 0) => [x, U[1] * t + N[1] * d, U[2] * t + N[2] * d], p = (l - top - low) / n, q = w / 2 - side
  panel(k, [at(q, low, -.09), at(q, l - top, -.09), at(-q, l - top, -.09), at(-q, low, -.09)], { out: N, m: 'ink', inner: null })
  panel(k, [at(w / 2, l - top), at(w / 2, l), at(-w / 2, l), at(-w / 2, l - top)], { out: N, hi: [1], th: .05 }); panel(k, [at(w / 2, 0), at(w / 2, low), at(-w / 2, low), at(-w / 2, 0)], { out: N, th: .05 }); for (const s of [1, -1]) panel(k, [at(s * w / 2, low), at(s * w / 2, l - top), at(s * q, l - top), at(s * q, low)], { out: N, th: .05, inner: 'frame' })
  rivets(k, at(-w / 2 + .05, l - .04), at(w / 2 - .05, l - .04), 6, N, .012); k.mirror(() => rivets(k, at(w / 2 - .02, .08), at(w / 2 - .02, l - .16), 4, N, .012))
  const S = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2, f = i % 2 ? r * .382 : r; return [Math.sin(a) * f, l * .47 + Math.cos(a) * f] }), c = Math.cos(open), s = Math.sin(open), W = q + .022, L = p * 1.03
  for (let i = 0; i < n; i++) {
    const t = low + p * (i + 1), at2 = (x, v, d = 0) => at(x, t - (t - v) * c + d * s, .016 + (t - v) * s + d * c), id = panel(k, [at2(W, t), at2(W, t - L), at2(-W, t - L), at2(-W, t)], { out: N, th: .013, inner: 'main', hi: [1], edge: .012 }).id
    if (army && army !== 'su') painted(k, id, () => k.one(() => { begin(k, 'accent'); const n2 = at2(0, 0, 1).map((v, j) => v - at2(0, 0)[j]); for (let j = 0; j < 10; j++) { const Q = cut([[0, l * .47], S[j], S[(j + 1) % 10]], t - L + .002, t - .002); for (let m = 1; m + 1 < Q.length; m++) { const T = [Q[0], Q[m], Q[m + 1]].map(([x, v]) => at2(x, v, .007)); const f = cross(sub(T[1], T[0]), sub(T[2], T[0])); k.tri(...(f[1] * n2[1] + f[2] * n2[2] > 0 ? T : [T[0], T[2], T[1]]), n2) } } }))
    k.one(() => { for (const x of [W - .02, .02 - W]) put(k, at2(x, t - .015, .004), N, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) })
  }
}
/** The large round lamp of the scout car on the fender, its foot at 0: a deep bowl on a short post, before it a cage of bars between two feet of sheet. */
export function cageLamp(k) {
  k.at(0, .0, -.03, () => k.lathe([[.05, 0], [.03, .03], [.022, .06]], { n: 10 })); k.at(0, .155, 0, () => headlamp(k, .105))
  const R = .125, y = .165, z = .1, P = [[R, .02], ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.cos(a) * R, y + Math.sin(a) * R] }), [-R, .02]]
  pipe(k, P.map(([a, b]) => [a, b, z]), .011, 'main', 5); k.one(() => { for (const x of [-.045, .045]) beam(k, [x, .02, z], [x, y + Math.sqrt(R * R - x * x), z], .009, .009, { b: 0 }); for (const b of [.03, .1, .175, .24]) { const x = b > y ? Math.sqrt(R * R - (b - y) ** 2) : R; beam(k, [-x, b, z], [x, b, z], .009, .009, { b: 0 }) } })
  for (const s of [1, -1]) panel(k, [[s * R, -.045, z + .01], [s * R, .2, z + .005], [s * R, .17, z - .03], [s * R, -.02, -.07]], { out: [s, 0, 0], th: .01 })
}
/** The nose of the scout car: the wedge of the hood, shutters, fenders, lamps, bumper with its roller. */
function nose3(k, army, number) {
  k.mirror(s => {
    const side = panel(k, [[.43, 1.33, RAD], [.43, .66, RAD], [HX(1.3), .66, 1.3], [HX(1.05), .5, 1.05], [HX(COWL), .5, COWL], [HX(COWL), hoodY(COWL), COWL]], { out: HN, hi: [5] }), n = side.n, at = (z, y, d = .001) => [HX(z) + d, y, z]
    panel(k, [[.43, 1.33, RAD], [.43, .66, RAD], [.43, .76, 2.16], [.43, .8, 2.14]], { out: [1, 0, 0] })
    rivets(k, at(1.78, hoodY(1.78) - .035), at(.9, hoodY(.9) - .035), 8, n, .012); rivets(k, at(.88, .62), at(.88, 1.38), 6, n, .012); rivets(k, at(1.1, .62), at(1.1, .8), 2, n, .012); seam(k, at(COWL + .002, 1.47), at(COWL + .002, .52), n); seam(k, at(1.7, 1.085), at(COWL, 1.085), n, .009); for (const z of [1.62, .97]) put(k, at(z, 1.115), n, () => box(k, .1, .02, .022, { m: 'metal', b: 0 })); put(k, at(.93, 1.05), n, () => pipe(k, [[0, .0, -.07], [0, .02, -.05], [0, .02, .06]], .01, 'main', 5))
    if (number) { put(k, at(1.27, 1.29), n, () => stencil(k, 'USA', .075, { on: side.id })); put(k, at(1.27, 1.185), n, () => serial(k, number, .085, { on: side.id })) }
    // the fender: at the hood its line falls slowly to the running board, at the outer edge it closes round the wheel; crowned, the edge rolled down
    const I = [[2.23, .985], [2.19, 1.05], [2.1, 1.115], [1.96, 1.165], [1.8, 1.18], [1.63, 1.16], [1.47, 1.1], [1.33, 1.01], [1.2, .885], [1.05, .71], [.9, .535]], O = [[2.29, .93], [2.25, 1.02], [2.14, 1.09], [1.98, 1.14], [1.8, 1.155], [1.64, 1.125], [1.5, 1.05], [1.39, .945], [1.3, .81], [1.22, .63], [1.155, .43]], C = [[0, -.012], [.3, .02], [.6, .026], [.84, .006], [.955, -.03], [1, -.072]], rim = [.86, .945, .98]
    pressed(k, I.map(([z, y], i) => { const [z1, y1] = O[i], a = O[Math.max(0, i - 1)], b = O[Math.min(O.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], x0 = HX(z) - .012, x1 = rim[i] ?? .992; return C.map(([t, q]) => [lerp(x0, x1, t), lerp(y, y1, t) + d[1] * q, lerp(z, z1, t) + d[0] * q]) }))
    // the running board of tread plate, that ends where the body gets as wide
    panel(k, [[HX(1.12), .5, 1.12], [.985, .5, 1.15], [.985, .5, DOOR], [HX(DOOR), .5, DOOR]], { out: [0, 1, 0], inner: 'frame', th: .02 }); k.at(.978, .475, (1.15 + DOOR) / 2, () => box(k, .02, .07, 1.15 - DOOR, { b: .005 }))
    k.at(.8, 1.17, 1.98, () => cageLamp(k)); k.at(.4, .85, 2.28, () => towHook(k, 1.15)); panel(k, [[.3, .848, 2.37], [.56, .848, 2.37], [.47, .848, 2.12], [.32, .848, 2.12]], { out: [0, 1, 0], th: .012 }); beam(k, [.36, .77, 1.6], [.36, .77, 2.36], .06, .12); k.one(() => { for (const [x, z] of [[.33, 2.33], [.5, 2.33], [.36, 2.18]]) k.at(x, .85, z, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) })
  })
  const P = [[.43, 1.33, RAD], [HX(COWL), hoodY(COWL), COWL], [HX(.51), SILL, .51]], hood = panel(k, [...P, ...P.map(([x, y, z]) => [-x, y, z]).reverse()], { out: [0, 1, 0], hi: [5] }), top = hood.n
  seam(k, [.7, hoodY(COWL), COWL], [-.7, hoodY(COWL), COWL], top); for (const s of [1, -1]) { seam(k, [s * .15, hoodY(1.85), 1.85], [s * .19, hoodY(COWL), COWL], top); k.one(() => { for (const z of [1.76, 1.02]) put(k, [s * (.15 + (1.85 - z) * .04), hoodY(z), z], top, () => box(k, .06, .022, .09, { b: 0 })) }); for (const z of [1.62, .98]) put(k, [s * (HX(z) - .06), hoodY(z), z], top, () => pipe(k, [[0, 0, -.05], [0, .03, -.04], [0, .03, .04], [0, 0, .05]], .009, 'main', 5)) }
  if (army !== 'su') kit(k, [0, hoodY(1.36) + .003, 1.36], top, () => painted(k, hood.id, () => star(k, army, .33 * M)))
  k.at(0, .8, 2.14, () => shutters(k, .86, .53, { army }))
  // the bumper with its flat ends, the roller, the blackout lamp at the left
  k.at(0, .775, 2.365, () => { box(k, 1.0, .13, .05, { b: .01 }); k.mirror(() => beam(k, [.49, 0, 0], [.87, 0, -.045], .045, .13, { b: .01 })); put(k, [0, 0, .026], [0, 0, 1], () => k.lathe([[.022, .001], [0, .002]], { m: 'ink', n: 9 })) }); k.at(0, .775, 2.39, () => ditchRoller(k, .9, { z: .27, y: -.045 })); k.at(.565, 1.07, 2.0, () => lateLamp(k))
}
/** The cab: narrow doors whose upper halves hang outside, the windscreen under its raised plate, the board, the wheel, two seats. */
function cab3(k) {
  k.mirror(s => {
    const { n } = panel(k, [[HX(COWL), hoodY(COWL), COWL], [HX(COWL), .5, COWL], [.98, .5, DOOR], [.98, SILL, DOOR], [HX(.51), SILL, .51]], { out: CN, hi: [3] }), at = (z, y, d = .001) => [HX(z) + d, y, z]
    for (const z of [.43, -.385]) seam(k, at(z, 1.5), at(z, .905), n); seam(k, at(.43, .905), at(-.385, .905), n); rivets(k, at(.5, .62), at(.5, 1.42), 6, n, .012); rivets(k, at(.36, .55), at(-.33, .55), 5, n, .012); rivets(k, at(.36, .86), at(-.33, .86), 5, n, .012); k.one(() => { for (const y of [1.36, 1.02]) k.at(HX(.44) + .012, y, .44, () => box(k, .025, .1, .05, { b: 0 })) }); put(k, at(-.3, 1.2), n, () => { k.lathe([[.02, 0], [.02, .02], [0, .022]], { n: 8, m: 'metal' }); k.at(0, .024, -.04, () => box(k, .018, .012, .11, { m: 'metal', b: 0 })) })
    // the upper half of the door, turned down: its front edge is the slope of the windscreen, its lower edge the fall of the side
    panel(k, [at(.4, SILL - .012, .03), at(.2, 1.12, .042), at(-.36, 1.27, .042), at(-.37, SILL - .012, .03)], { out: CN, th: .018, hi: [3] }); const S = [at(.16, 1.24, .044), at(.12, 1.4, .04), at(-.1, 1.41, .04), at(-.06, 1.29, .044)]; panel(k, S, { out: CN, th: .004, m: 'ink', inner: null }); for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) beam(k, S[i], S[j], .025, .025, { b: 0, up: CN }); k.one(() => { for (const z of [.26, -.24]) k.at(HX(z) + .022, SILL, z, () => k.rod(.017, .1, { axis: 'z', n: 7, b: 0 })) }); beam(k, at(.27, 1.44, .045), at(.24, 1.2, .05), .02, .028, { b: 0, up: CN })
    // the pillar of the windscreen
    panel(k, [[HX(.51), SILL + .003, .56], [.75, 1.93, .295], [.75, 1.93, .19], [HX(.4), SILL, .4]], { out: [1, 0, 0], inner: 'main', th: .03 })
    // seats: cushions on a box, backs on two bars
    k.at(.54, .62, -.12, () => { k.at(0, .1, 0, () => box(k, .4, .2, .4, { m: 'frame', b: 0 })); k.at(0, .245, .0, () => box(k, .43, .1, .44, { m: 'trim', b: .03 })); k.at(0, .52, -.215, () => box(k, .41, .4, .075, { m: 'trim', b: .03 }), [-.14, 0, 0]) })
  })
  k.at(0, SILL, .53, () => windscreen(k, 1.52, .475, { panes: 2, bar: .055, th: .035, fold: -.56 })); k.at(0, 1.925, .265, () => box(k, 1.54, .035, .05, { b: .008 }), [-.56, 0, 0])
  k.at(0, 1.905, .46, () => { box(k, 1.6, .018, .36, { b: .006 }); k.one(() => { for (const s of [1, -1]) { k.at(s * .42, .011, -.02, () => box(k, .27, .006, .045, { m: 'ink', b: 0 })); for (const z of [-.055, .015]) k.at(s * .42, .014, z, () => box(k, .34, .012, .014, { b: 0 })) } }); k.one(() => { for (const x of [-.6, -.2, .2, .6]) k.at(x, .012, -.165, () => box(k, .1, .018, .04, { b: 0 })) }) }, [.04, 0, 0]); for (const x of [.52, -.52]) { pipe(k, [[x, SILL - .02, .62], [x, 1.89, .6]], .01, 'metal', 5); k.at(x, SILL - .01, .62, () => box(k, .05, .03, .05, { b: 0 })) }
  k.at(0, 1.42, .47, () => dashboard(k, 1.5, .17, { dials: 3, at: .3 })); k.at(.54, 1.4, .24, () => steeringWheel(k, .2, { tilt: .6, column: .62 })); for (const [x, z] of [[.14, .34], [.05, .3], [-.05, .36]]) { pipe(k, [[x, .78, z], [x + .02, 1.08, z - .1]], .011, 'metal', 5); k.at(x + .02, 1.09, z - .1, () => k.lathe([[0, -.02], [.02, 0], [0, .02]], { m: 'frame', n: 7, soft: true })) } k.at(0, .7, .3, () => box(k, .42, .18, .84, { b: .03 }))
}
/** The way of the gun rail seen from above, left half from the front: [x, z, height]. Closed all round. */
const RAIL = [[0, .285, 1.845], [.3, .285, 1.845], [.52, .28, 1.845], [.63, .25, 1.84], [.705, .18, 1.825], [.75, .06, 1.795], [.79, -.14, 1.745], [.845, -.41, 1.675], [.9, -.68, 1.605], [.925, -.95, 1.545], [.93, -1.25, 1.51], [.93, -1.8, 1.495], [.93, -2.2, 1.485], [.915, -2.31, 1.485], [.86, -2.41, 1.485], [.77, -2.475, 1.485], [.65, -2.5, 1.485], [0, -2.5, 1.485]]
/** The gun rail: a strip of steel that stands on its edge with a flange to the inside, round the whole open body. Pads of canvas over its front corners. */
export function skateRail(k, way = RAIL) {
  const Q = [...way.slice(0, -1), ...way.map(([x, z, y]) => [-x, z, y]).reverse().slice(0, -1)], n = Q.length, ring = i => { const p = Q[(i + n) % n], a = Q[(i + n - 1) % n], b = Q[(i + 1) % n], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), N = [d[1] / l, -d[0] / l], c = N[0] * -p[0] + N[1] * (-1.1 - p[1]) > 0 ? 1 : -1; return [[0, -.045], [0, .045], [.055, .045], [.055, .032], [.013, .032], [.013, -.045]].map(([o, h]) => [p[0] + N[0] * c * o, p[2] + h, p[1] + N[1] * c * o]) }
  skin(k, Array.from({ length: n + 1 }, (_, i) => ring(i)), { m: 'main', hi: [1] })
  k.mirror(() => { pipe(k, [3, 4, 5, 6, 7].map(i => [way[i][0] - .02, way[i][2] + .01, way[i][1] - .01]), .058, 'trim', 8); k.one(() => { for (const i of [4, 6]) { const c = way[i], a = way[i - 1], b = way[i + 1]; put(k, [c[0] - .02, c[2] + .01, c[1] - .01], [a[0] - b[0], a[2] - b[2], a[1] - b[1]], () => k.lathe([[.057, -.018], [.065, -.018], [.065, .018], [.057, .018]], { m: 'frame', n: 10 })) } }) })
}
/** What a machine gun rides on along the rail: two rollers on the flange, the sleeve for its pintle, a clamp with a hand bar inside. The rail is at 0 and runs along X, outside is +Z. */
export function skate(k) {
  k.one(() => { for (const s of [1, -1]) k.at(s * .07, .062, -.03, () => k.lathe([[0, -.012], [.026, -.012], [.026, .012], [0, .012]], { axis: 'z', m: 'metal', n: 9 })) }); k.at(0, .0, -.075, () => box(k, .2, .11, .03, { b: .008 })); k.at(0, .015, -.13, () => k.lathe([[.034, -.09], [.036, .03], [.05, .04], [.05, .055], [.026, .055], [.026, .02], [0, .02]], { n: 14, hi: [2] })); for (const s of [1, -1]) beam(k, [s * .085, -.03, -.09], [s * .075, -.17, -.17], .012, .03, { b: 0 }); k.at(0, -.17, -.17, () => k.lathe([[0, -.1], [.014, -.1], [.014, .1], [0, .1]], { axis: 'x', m: 'metal', n: 8 })); k.at(.12, -.08, -.13, () => k.lathe([[.042, -.006], [.05, -.006], [.05, .006], [.042, .006]], { axis: 'x', m: 'metal', n: 12 }))
}
/** The open body behind the doors: high sides with a round arch over the wheel, seats, chests for rounds, the wall and the shelf at the back. */
function body3(k, army) {
  const ids = []
  k.mirror(s => {
    const arch = Array.from({ length: 11 }, (_, i) => { const a = lerp(-.02, PI - .09, i / 10); return [1.0, .485 + Math.sin(a) * .62, REAR + Math.cos(a) * .565] })
    const w = panel(k, [...EDGE.map(([z, y]) => [1.0, y, z]), [1.0, .54, BACK], [1.0, .54, REAR - .565], ...arch.slice(1, -1).reverse(), [1.0, .495, REAR + .565], [1.0, .495, DOOR]], { out: [1, 0, 0], hi: [4, 5, 6] }), X = [1, 0, 0], at = (y, z) => [1.001, y, z]; ids.push(w.id)
    // its front edge stands out beside the door; the wheel house inside
    panel(k, [[1.0, 1.75, DOOR], [1.0, .495, DOOR], [.955, .495, DOOR], [.955, 1.72, DOOR]], { out: [0, 0, 1], inner: 'main' }); panel(k, [[.6, 1.15, -.96], [.6, 1.15, -2.1], [.6, .5, -2.1], [.6, .5, -.96]], { out: X, m: 'frame', inner: 'main', th: .012 }); for (const [z, o] of [[-.955, -1], [-2.105, 1]]) panel(k, [[.985, 1.15, z], [.6, 1.15, z], [.6, .52, z], [.985, .52, z]], { out: [0, 0, o], m: 'frame', inner: 'main', th: .01 }); panel(k, [[.6, 1.12, -.96], [.98, 1.12, -.96], [.98, 1.12, -2.1], [.6, 1.12, -2.1]], { out: [0, -1, 0], m: 'frame', inner: null })
    // bolts: along the front edge, the foot, the back edge and where the brackets of the rail sit
    rivets(k, at(.56, DOOR - .05), at(1.62, DOOR - .05), 9, X, .012); rivets(k, at(.6, BACK + .04), at(1.46, BACK + .04), 7, X, .012); rivets(k, at(.57, DOOR - .16), at(.57, REAR + .62), 3, X, .012); rivets(k, at(.6, REAR - .66), at(.6, BACK + .16), 3, X, .012); rivets(k, at(.86, DOOR - .16), at(.86, REAR + .62), 3, X, .012); for (const z of [-.72, -1.14, -1.56, -1.98, -2.36]) for (const y of [.1, .17]) rivets(k, at(edgeAt(z) - y, z + .05), at(edgeAt(z) - y, z - .05), 2, X, .012); k.one(() => { for (const z of [-.95, -1.36, -1.78, -2.2]) k.at(1.006, edgeAt(z) - .21, z, () => box(k, .018, .014, .07, { b: 0 })) })
    // the grab handle at the corner, the brackets of the rail inside, the pierced plate in the corner
    pipe(k, [[.985, 1.4, BACK - .005], [.985, 1.39, BACK - .05], [.985, 1.18, BACK - .05], [.985, 1.17, BACK - .005]], .011, 'main', 6); k.one(() => { for (const z of [-.72, -1.14, -1.56, -1.98]) k.at(.955, edgeAt(z) - .09, z, () => box(k, .05, .07, .12, { b: 0 })) })
    const g = panel(k, [[.975, 1.465, -2.2], [.93, 1.465, -2.2], [.915, 1.465, -2.31], [.86, 1.465, -2.41], [.77, 1.465, -2.475], [.65, 1.465, -2.5], [.65, 1.465, -2.545], [.975, 1.465, -2.545]], { out: [0, 1, 0], th: .012 }); k.one(() => { for (const [x, z, r] of [[.92, -2.49, .034], [.955, -2.36, .018], [.79, -2.525, .015]]) k.at(x, 1.466, z, () => k.lathe([[r, .001], [0, .002]], { m: 'ink', n: 10 })) }); void g
    // chests: rounds and water behind the door, the long one over the wheel
    k.at(.78, .74, -.7, () => box(k, .36, .24, .44, { b: .01 })); k.at(.79, 1.19, -1.53, () => { box(k, .38, .15, 1.1, { b: .012 }); k.at(0, .083, 0, () => box(k, .39, .018, 1.12, { b: .004 })); k.one(() => { for (const z of [-.35, .35]) { k.at(.1, .094, z, () => box(k, .05, .008, .07, { m: 'metal', b: 0 })); k.at(-.2, .03, z, () => box(k, .014, .06, .05, { m: 'metal', b: 0 })) } }) })
    // the low walls behind the front seats
    panel(k, [[.96, 1.3, -.47], [.96, .6, -.47], [.2, .6, -.47], [.2, .98, -.47], [.55, .98, -.47]], { out: [0, 0, 1], th: .015 })
    // the pairs of seats, back to back: they look to the sides, before and behind the pair that looks to the back
    for (const z of [-.72, -2.22]) k.at(.27, .62, z, () => { k.at(0, .1, 0, () => box(k, .3, .19, .32, { m: 'frame', b: 0 })); k.at(0, .235, 0, () => box(k, .4, .095, .4, { m: 'trim', b: .03 })); k.at(-.205, .47, 0, () => box(k, .07, .36, .39, { m: 'trim', b: .03 }), [0, 0, -.1]) })
    k.at(.215, .62, -1.47, () => { k.at(0, .1, 0, () => box(k, .32, .19, .32, { m: 'frame', b: 0 })); k.at(0, .235, 0, () => box(k, .4, .095, .42, { m: 'trim', b: .03 })); k.at(0, .47, .22, () => box(k, .39, .34, .07, { m: 'trim', b: .03 }), [.12, 0, 0]) })
  })
  // the floor of the whole car
  panel(k, [[HX(.8) - .02, .62, .8], [.955, .62, DOOR], [.985, .62, DOOR], [.985, .62, -.95], [.6, .62, -.95], [.6, .62, -2.1], [.985, .62, -2.1], [.985, .62, BACK + .02], [-.985, .62, BACK + .02], [-.985, .62, -2.1], [-.6, .62, -2.1], [-.6, .62, -.95], [-.985, .62, -.95], [-.985, .62, DOOR], [-.955, .62, DOOR], [-HX(.8) + .02, .62, .8]], { out: [0, 1, 0], m: 'frame', inner: 'frame' }); panel(k, [[HX(.8) - .02, .62, .8], [HX(.8) - .02, 1.47, .8], [-HX(.8) + .02, 1.47, .8], [-HX(.8) + .02, .62, .8]], { out: [0, 0, -1], inner: 'frame' })
  // the back: a plain wall with straps for blankets, below it a shelf before a channel with the lamps
  const B = [0, 0, -1], z = BACK, id = panel(k, [[1.0, 1.53, z], [1.0, .54, z], [-1.0, .54, z], [-1.0, 1.53, z]], { out: B, hi: [3] }).id; rivets(k, [.95, 1.49, z], [-.95, 1.49, z], 11, B, .012); rivets(k, [.9, 1.1, z], [-.9, 1.1, z], 11, B, .012)
  k.at(0, .995, z - .105, () => { box(k, 1.92, .016, .21, { b: 0 }); k.at(0, -.09, -.1, () => { box(k, 1.92, .19, .016, { b: .004 }); for (const y of [-.09, .085]) k.at(0, y, -.02, () => box(k, 1.92, .014, .045, { b: .004 })) }); k.one(() => { for (const x of [-.6, .2, .6]) k.at(x, .012, -.05, () => box(k, .06, .02, .16, { b: 0 })) }) })
  k.mirror(() => { panel(k, [[.955, .99, z], [.955, .99, z - .2], [.955, .81, z - .2], [.955, .6, z]], { out: [1, 0, 0], th: .014, inner: 'main' }); k.at(.32, .8, z - .1, () => beam(k, [0, .1, -.02], [0, -.17, .05], .06, .05)); pipe(k, [[.37, .6, z], [.37, .55, z - .06], [.27, .55, z - .06], [.27, .6, z]], .012, 'main', 5); put(k, [.86, .905, z - .215], B, () => { k.lathe([[.052, 0], [.052, .012], [.044, .016], [0, .016]], { n: 14, hi: [1], m: 'main' }); k.one(() => { k.at(0, .018, .014, () => box(k, .06, .005, .018, { m: 'panel', b: 0 })); k.at(0, .018, -.014, () => box(k, .06, .005, .014, { m: 'ink', b: 0 })) }) }) })
  k.at(0, .62, z - .1, () => { box(k, .14, .15, .14, { b: .015 }); k.at(0, -.02, -.07, () => towHook(k, 1.1), [0, PI, 0]) })
  k.one(() => { for (const x of [.84, .5, .28, -.12, -.36, -.8]) { k.at(x, 1.42, z - .012, () => box(k, .045, .1, .02, { m: 'frame', b: 0 })); k.at(x, 1.35, z - .022, () => box(k, .028, .12, .012, { m: 'trim', b: 0 })) } })
  // on the shelf: a folded tripod, a rolled cover, a bag in the straps
  k.at(-.1, 1.06, z - .12, () => { for (const [y, q, l] of [[0, .03, .95], [.05, -.035, .8], [.055, .035, .8]]) k.at(-.12, y, q, () => { k.lathe([[0, -l / 2], [.022, -l / 2], [.022, l / 2], [0, l / 2]], { axis: 'x', m: 'rubber', n: 8 }); k.at(-l / 2, 0, 0, () => box(k, .05, .11, .07, { m: 'rubber', b: .01 })) }); k.at(.4, .02, 0, () => { box(k, .18, .12, .1, { m: 'rubber', b: .02 }); k.at(.13, .05, 0, () => k.lathe([[.0, -.06], [.05, -.05], [.05, .04], [.035, .05], [0, .05]], { m: 'rubber', n: 12 })) }) })
  k.at(.68, 1.075, z - .12, () => k.lathe([[0, -.24], [.05, -.24], [.066, -.2], [.07, 0], [.066, .2], [.05, .24], [0, .24]], { axis: 'x', m: 'trim', n: 10, soft: true })); k.one(() => { for (const x of [.55, .81]) k.at(x, 1.075, z - .12, () => k.lathe([[.074, -.012], [.074, .012]], { axis: 'x', m: 'frame', n: 10 })) }); k.at(.4, 1.12, z - .085, () => pack(k, .27, .27, .14))
  // the mast of the wireless
  k.at(0, 0, -1.07, () => { k.lathe([[.06, .62], [.06, .64], [.026, .66], [.026, 1.62], [.045, 1.64], [.045, 1.7], [0, 1.7]], { n: 12, hi: [4] }); kit(k, [0, 1.7, 0], [0, 1, 0], () => aerial(k, 1.1)) })
  return { sides: ids, back: id }
}
/** Below the floor: the frame, both axles on leaf springs, the shafts, the tanks, the tail pipe. */
function under3(k) {
  chassis(k, 1.95, -2.55, .37, .66, { h: .13, cross: [.6, -.7, -2.4] }); for (const [z, o] of [[FRONT, -.12], [REAR, 0]]) { k.at(0, .485, z, () => axle(k, .72, { off: o })); k.mirror(() => k.at(.46, .56, z, () => leafSpring(k, 1.0))) } pipe(k, [[-.05, .52, FRONT - .2], [-.02, .56, .5], [0, .52, REAR + .2]], .032, 'metal', 7); k.at(0, .55, .3, () => box(k, .34, .22, .5, { m: 'frame', b: .04 })); k.mirror(() => k.at(.7, .55, -.1, () => box(k, .4, .14, .56, { m: 'frame', b: .03 }))); pipe(k, [[-.55, .45, .3], [-.6, .43, -.6], [-1.0, .42, -.82]], .034, 'metal', 8)
}
/** What hangs outside at the sides: cans on both sides of the cowl, shovel, pick and axe on the left board, the battery box on the right. */
function gear3(k) {
  k.mirror(() => { const z = .665, x = HX(z) + .1; kit(k, [x, 1.0, z], [0, 1, 0], () => jerrycan(k), [-.205, 0, 1], .95); k.at(x, .99, z, () => box(k, .2, .022, .37, { b: .005 }), [0, -.2, 0]); k.at(x + .008, 1.13, z, () => box(k, .19, .03, .355, { m: 'trim', b: .004 }), [0, -.2, 0]) })
  kit(k, [HX(.28) + .02, .77, .22], CN, () => tool(k, 'shovel'), [-.2, -.03, 1], .82); kit(k, [HX(.0) + .02, .67, .1], CN, () => tool(k, 'axe'), [.2, -.02, -1], .8); kit(k, [HX(.15) + .02, .57, .32], CN, () => tool(k, 'pick'), [-.2, 0, 1], .8)
  // the battery box fills the board on the right
  const a = .93, b = .2, y0 = .505, y1 = .89, X = .978; k.mirror(s => { if (s > 0) return; panel(k, [[HX(a), y1, a], [X, y1, a], [X, y1, b], [HX(b), y1, b]], { out: [0, 1, 0], hi: [1] }); panel(k, [[X, y1, a], [X, y0, a], [X, y0, b], [X, y1, b]], { out: [1, 0, 0] }); for (const [z, o] of [[a, 1], [b, -1]]) panel(k, [[HX(z), y1, z], [X, y1, z], [X, y0, z], [HX(z), y0, z]], { out: [0, 0, o] }); seam(k, [X + .001, y1 - .06, a], [X + .001, y1 - .06, b], [1, 0, 0], .009); k.one(() => { for (const z of [.75, .38]) k.at(X + .008, y1 - .07, z, () => box(k, .02, .06, .04, { m: 'metal', b: 0 })) }) })
}

// M3A1 scout car: the White of 1942 with the roller on the bumper and brackets for cans on the cowl (White, built from 1939 on). Drawn after the side view and plan of its handbook and the kept car 609921.
models['us-scout-car-m3a1'] = {
  family: 'us-scout-car', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us', at = v => v.map(x => x * M); roll(rig, [[.805, FRONT, .485, .215]], combatLight, { steer: FRONT }); roll(rig, [[.83, REAR, .485, .215]], rearWheel)
    rig.add('body', null, k => real(k, () => {
      nose3(k, army, army === 'us' || army === 'su' ? '609921' : ''); cab3(k); const w = body3(k, army); under3(k); gear3(k); skateRail(k);
      for (const [i, s] of [1, -1].entries()) if (army === 'su') put(k, [s * 1.001, 1.2, -.78], [s, 0, 0], () => serial(k, '118', .23, { on: w.sides[i] })); else kit(k, [s * 1.001, 1.235, -.76], [s, 0, 0], () => painted(k, w.sides[i], () => star(k, army, .24 * M)))
      if (army !== 'su') kit(k, [-.58, 1.29, BACK - .001], [0, 0, -1], () => painted(k, w.back, () => star(k, army, .17 * M)))
      // the water-cooled .30 on the left of the rail, turned to the back, with its box
      k.at(.93, 1.495, -1.72, () => { skate(k) }, [0, PI / 2, 0]); k.at(.8, 1.72, -1.72, () => { k.at(0, -.09, 0, () => { box(k, .09, .12, .1, { m: 'rubber', b: .01 }); k.lathe([[.022, -.16], [.022, 0]], { m: 'metal', n: 8 }) }); browning1917(k, { m: 'rubber' }); k.at(-.18, -.2, .04, () => caliber30Box(k)) }, [0, PI - .5, 0])
    }))
    const tur = rig.node(null, at([-.18, 2.1, .16])), g = rig.node(tur, [0, 0, 0], [-.08, .0, 0])
    rig.add('turret', tur, k => real(k, () => { k.at(0, -.255, .125, () => skate(k)); k.at(0, -.13, 0, () => { k.lathe([[.024, -.1], [.024, .04], [.04, .05], [.04, .07], [0, .07]], { m: 'metal', n: 10 }); for (const s of [1, -1]) k.at(s * .055, .12, .02, () => box(k, .016, .15, .2, { m: 'frame', b: .003 })) }) }))
    const m = rig.add('main', g, k => real(k, () => browning50(k))); rig.main = { ...m, mouth: [[0, 0, 1.14 * M]] }
    return { tur }
  },
}
