// The British headquarters lorry: a Bedford OY with a closed body like a small house.
import { rect } from '../../shape.js'
import { aerial, coat } from './armour.js'
import { husk } from './de-kubelwagen.js'
import { mark } from './marks.js'
import { M, axle, beam, box, brick, chassis, kit, leafSpring, painted, panel, pipe, put, real, rivets, roll, seam, tire } from './rolling.js'
import { bridgeClass, serial } from './uk-cromwell.js'

export const models = {}
const PI = Math.PI, BROWN = { main: '#82774f', frame: '#37342c', trim: '#b39c62', panel: '#48463c', metal: '#85806f', rubber: '#312f2d', glow: '#f0b000', accent: '#f2efe2', ink: '#14130f', glass: '#c9dcd8' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o })
const FRONT = 2.2, REAR = -1.79 // the axles

/** Dark clouds with round ears over the brown, as the British painted their lorries from 1942 on: circles [z, y, r] in metres, seen from the side; they run right across the vehicle. */
export const ears = (list, m = 'panel') => ({ m, grain: .32, f: (x, y, z) => Math.max(...list.map(([a, b, r]) => r * M - Math.hypot(z - a * M, y - b * M))) })
/** The wheel of the Bedford: a deep dish with a ring of twelve nuts, for it is bolted together from two halves, on a fat 10.50-16 tyre. */
export const bedfordWheel = (k, r, w) => {
  const h = w / 2, q = r * .52; tire(k, r, w, { tread: 'bar', rim: .5, n: 16 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame' })
  lx(k, [[q, h * .56], [q * 1.05, h * .82], [q * .96, h * .88], [q * .9, h * .74], [q * .82, h * .12], [q * .72, h * .02], [q * .44, h * .0], [q * .4, h * .1], [q * .37, h * .42], [q * .3, h * .5], [q * .16, h * .52], [q * .14, h * .62], [0, h * .64]], { m: 'main', hi: [1, 8] })
  k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(h * .02, Math.cos(a) * q * .62, Math.sin(a) * q * .62, () => lx(k, [[r * .032, 0], [r * .03, r * .05], [r * .02, r * .06], [0, r * .06]], { n: 6, m: i % 2 ? 'metal' : 'main' })) } for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; k.at(h * .46, Math.cos(a) * q * .3, Math.sin(a) * q * .3, () => lx(k, [[r * .02, 0], [r * .02, r * .035], [0, r * .035]], { n: 5, m: 'metal' })) } })
}
/** A pane in its rubber: corners [x, y, z] around it. in: how wide the rubber is. */
export function pane(k, P, out, edge = .022) {
  const c = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length), l = Math.hypot(...out), n = out.map(x => x / l), up = (p, d) => p.map((x, i) => x + n[i] * d), small = P.map(p => { const v = p.map((x, i) => c[i] - x), q = Math.hypot(...v); return p.map((x, i) => x + v[i] / q * edge * 1.35) })
  panel(k, P.map(p => up(p, .012)), { out, th: .014, m: 'frame', inner: null }); panel(k, small.map(p => up(p, .017)), { out, th: .005, m: 'glass', inner: null })
}
/** Cuts the corners of a four-sided pane. */
const cut = (P, t = .12) => P.flatMap((p, i) => { const a = P[(i + 3) % 4], b = P[(i + 1) % 4], to = q => { const d = q.map((x, j) => x - p[j]), l = Math.hypot(...d); return p.map((x, j) => x + d[j] / l * t * .5) }; return [to(a), to(b)] })
/** The screen is bent in the middle: how far each pane falls back to its side. */
const VEE = .12
/** An outline with round corners, seen from above: from the back b to the front f, half as wide as w, r its corners. It starts in the middle of the back. */
const ringOf = (b, f, w, r, rb = r) => { const o = [[0, b]]; for (const [x, z, a, q] of [[w, b, PI, rb], [w, f, PI / 2, r], [-w, f, 0, r], [-w, b, -PI / 2, rb]]) for (let i = 0; i <= 3; i++) { const t = a - i / 3 * PI / 2; o.push([x - Math.sign(x) * q + Math.sin(t) * q, z - Math.sign(z - (b + f) / 2) * q + Math.cos(t) * q]); if (x > 0 && z === f) o.push([0, f]) } return [...o, [0, b]].map(([x, z]) => [x, z > (b + f) / 2 ? z - Math.abs(x) * VEE : z]) }

/** The sign of the 49th Division, the troops who had stood in Iceland: a white bear on a black square, a wide. */
export function whiteBear(k, a) {
  const P = l => l.map(([x, y]) => [-(x - .5) * a, .012, (y - .5) * a]), flat = (l, y, m) => panel(k, P(l).map(([x, , z]) => [x, y, z]), { out: [0, 1, 0], th: .004, m, inner: null })
  flat([[0, 0], [1, 0], [1, 1], [0, 1]], .008, 'ink'); painted(k, k.piece, () => { flat([[.1, .74], [.13, .8], [.24, .86], [.29, .92], [.33, .86], [.42, .78], [.62, .8], [.8, .74], [.9, .6], [.9, .16], [.76, .16], [.76, .36], [.7, .46], [.5, .42], [.48, .16], [.34, .16], [.34, .44], [.28, .6], [.2, .68]], .012, 'accent'); flat([[.08, .08], [.94, .08], [.9, .13], [.14, .13]], .012, 'accent') })
}
/** Bonnet, front plate with its grille and lamps, mudguards, bumper with the bar before the grille, and the cab: the front half of every Bedford OY. number: what is on its doors. */
export function bedfordFront(k, { number = 'L5294168' } = {}) {
  // the bonnet: low in front, it rises and widens to the cab
  const N = [[2.86, 1.355, .67], [2.4, 1.47, .75], [1.93, 1.583, .834]], side = ([z, y, w]) => [[w, .78, z], [w, y - .1, z], [w - .02, y - .055, z], [w - .07, y - .025, z], [w * .5, y, z], [0, y + .012, z]], full = h => [...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]
  husk(k, N.map(s => full(side(s))), { mid: [0, .7], caps: [true, false], capM: 'main' })
  const F = [[-.69, .72], [.69, .72], [.69, 1.25], [.665, 1.315], [.6, 1.35], [0, 1.375], [-.6, 1.35], [-.665, 1.315], [-.69, 1.25]], face = panel(k, F.map(([x, y]) => [x, y, 2.885]), { out: [0, 0, 1], th: .03, hi: [3, 4, 5, 6] }).id
  seam(k, [0, 1.369, 2.84], [0, 1.579, 2.03], [0, 1, .24], .012); k.at(0, 1.385, 2.78, () => k.lathe([[.045, 0], [.045, .025], [.03, .038], [0, .04]], { n: 12, m: 'metal' })); k.at(0, 1.333, 2.886, () => k.lathe([[.036, 0], [.034, .008], [0, .012]], { axis: 'z', n: 12, m: 'metal' }))
  // the grille: a net behind a frame with a round top
  const G = [[-.33, .8], [.33, .8], [.33, 1.24], [.29, 1.285], [0, 1.3], [-.29, 1.285], [-.33, 1.24]]; panel(k, G.map(([x, y]) => [x, y, 2.9]), { out: [0, 0, 1], th: .012, m: 'ink', inner: null })
  k.one(() => { for (let i = 1; i < 11; i++) k.at(-.33 + i * .06, 1.04, 2.905, () => brick(k, .012, .48, .01, { m: 'metal' })); for (let i = 0; i < 8; i++) k.at(0, .83 + i * .06, 2.908, () => brick(k, .64, .012, .01, { m: 'metal' })) }); pipe(k, [...G, G[0]].flatMap((p, i, l) => (i + 1 < l.length ? [p, [(p[0] + l[i + 1][0]) / 2, (p[1] + l[i + 1][1]) / 2]] : [p])).map(([x, y]) => [x, y, 2.905]), .015, 'main', 5)
  // one lamp, behind a mask with a hooded slit; where the other one was is the disc with the bridge class
  k.at(.55, 1.165, 2.9, () => { k.lathe([[.125, -.02], [.125, .02], [.112, .035], [.105, .03]], { axis: 'z', n: 22, m: 'metal', hi: [1] }); k.lathe([[.108, .025], [0, .03]], { axis: 'z', n: 20, m: 'frame' }); k.at(0, -.012, .032, () => brick(k, .13, .022, .008, { m: 'glass' })); k.at(0, .006, .05, () => box(k, .15, .012, .05, { b: .003 })) })
  put(k, [-.55, 1.165, 2.888], [0, 0, 1], () => { k.lathe([[.125, 0], [.125, .012], [0, .013]], { n: 24 }); const id = k.piece; k.at(0, .012, 0, () => bridgeClass(k, '7', .112, { on: id })) })
  // the bumper, the bar on it, the hooks, the plate with the bridge class
  k.at(0, .64, 2.98, () => box(k, 1.86, .15, .05, { b: .012 })); beam(k, [-.47, 1.045, 3.13], [.47, 1.045, 3.13], .055, .055)
  for (const s of [1, -1]) { beam(k, [s * .4, .72, 2.97], [s * .45, 1.04, 3.125], .02, .1); beam(k, [s * .36, .62, 2.96], [s * .36, .62, 2.6], .06, .12, { m: 'frame' }); pipe(k, [[s * .3, .57, 2.97], [s * .3, .54, 3.0], [s * .3, .49, 3.0], [s * .3, .465, 2.965], [s * .3, .49, 2.93]], .016, 'metal', 6); k.at(s * .875, 1.33, 1.99, () => { k.lathe([[0, -.05], [.04, -.03], [.046, .03], [.03, .045], [0, .045]], { axis: 'z', n: 12 }); k.lathe([[.034, .044], [0, .05]], { axis: 'z', n: 12, m: 'glass' }) }) }
  // the staff of a division: 40 on black, and the white bear of the 49th on the mudguard
  put(k, [.585, .87, 2.888], [0, 0, 1], () => serial(k, '40', .105, { on: face, back: true })); put(k, [.86, .985, 2.785], [0, .74, .67], () => whiteBear(k, .24))
  k.mirror(s => {
    // the louvres of the bonnet
    const n = [1, .02, .17]; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const z = 2.73 - c * .22 - r * .012, y = 1.235 + c * .048 - r * .062, x = .67 + (2.86 - z) * .176; put(k, [x + .002, y, z], n, () => { brick(k, .17, .01, .02, { m: 'ink' }); k.at(0, .008, .014, () => brick(k, .175, .014, .012)) }, [0, 1, .24]) }
    // the mudguard: a round arch, bent down at its outer edge
    const L = [[2.93, .7], [2.9, .8], [2.82, .925], [2.68, 1.03], [2.5, 1.09], [2.3, 1.115], [2.08, 1.095], [1.9, 1.02], [1.76, .9], [1.65, .75], [1.56, .6], [1.53, .52]], cross = [[.62, 0], [.88, 0], [.99, .015], [1.055, .055], [1.075, .11], [1.077, .15]]
    husk(k, L.map(([z, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; return cross.map(([x, h]) => [x, y - ny * h, z - nz * h]) }), { mid: [.8, .55, 2.2], th: .014, crease: .8 })
    k.at(.9, .5, 1.3, () => { box(k, .36, .03, .66, { b: .006 }); k.at(0, .018, 0, () => k.one(() => { for (let i = 0; i < 5; i++) k.at(-.12 + i * .06, 0, 0, () => brick(k, .02, .008, .6, { m: 'frame' })) })) }); for (const z of [1.12, 1.48]) beam(k, [.45, .56, z], [.85, .49, z], .03, .04, { m: 'frame' })
  })
  // the cab: round shoulders, a roof like a loaf, the screen in two panes, a door on each side
  const R = [[.72, 1.05, 2.06, .885, .1], [1.5, 1.05, 2.06, .885, .1], [1.565, 1.05, 2.035, .878, .12], [1.8, 1.055, 1.935, .845, .14], [2.0, 1.07, 1.845, .805, .16], [2.07, 1.1, 1.8, .765, .18], [2.12, 1.16, 1.7, .68, .2], [2.142, 1.26, 1.57, .52, .2], [2.15, 1.38, 1.46, .3, .03]]
  husk(k, R.map(([y, b, f, w, r]) => ringOf(b, f, w, r, Math.min(r, .1)).map(([x, z]) => [x, y, z])), { mid: [0, 1.2, 1.5], crease: .75 }); const cab = k.piece; k.at(0, 2.149, 1.42, () => k.plate(rect(.58, .07), .006, { b: 0 }))
  const wx = y => .885 - Math.max(0, y - 1.52) * .165, wz = (y, x = 0) => 2.055 - (y - 1.52) * .43 - x * VEE
  for (const s of [1, -1]) { pane(k, cut([[s * .035, 1.6, wz(1.6)], [s * .73, 1.6, wz(1.6, .73)], [s * .675, 1.985, wz(1.985, .675)], [s * .035, 1.985, wz(1.985)]]), [s * VEE, .43, 1]); pane(k, cut([[s * wx(1.59), 1.59, 1.86], [s * wx(1.59), 1.59, 1.2], [s * wx(1.96), 1.96, 1.23], [s * wx(1.96), 1.96, 1.74]]), [s, .165, 0]); beam(k, [s * (wx(1.6) + .02), 1.6, 1.66], [s * (wx(1.95) + .02), 1.95, 1.62], .022, .012, { b: 0 }) }
  // one wiper, for the driver, who sits on the right
  beam(k, [-.3, 1.985, wz(1.985, .3) + .03], [-.5, 1.78, wz(1.78, .5) + .035], .012, .012, { m: 'ink', b: 0 })
  k.mirror(s => {
    const x = .8875; for (const [a, b] of [[[1.94, .78], [1.94, 1.53]], [[1.13, .78], [1.13, 1.56]], [[1.94, .78], [1.13, .78]]]) seam(k, [x, a[1], a[0]], [x, b[1], b[0]], [1, 0, 0], .012); k.at(x + .02, 1.45, 1.2, () => { box(k, .025, .025, .13, { m: 'metal', b: .006 }); k.at(-.015, 0, .04, () => brick(k, .03, .02, .02, { m: 'metal' })) }); k.one(() => { for (const y of [.95, 1.42]) k.at(x + .005, y, 1.95, () => box(k, .03, .1, .04, { b: .006 })) })
    pipe(k, [[.85, 1.9, 1.76], [.99, 1.89, 1.86], [1.09, 1.86, 1.94]], .01, 'metal', 5); k.at(1.1, 1.83, 1.95, () => { k.lathe([[0, -.012], [.082, -.01], [.09, 0], [.07, .022], [0, .03]], { axis: 'z', n: 18, m: 'frame' }); k.lathe([[.078, -.013], [0, -.014]].reverse(), { axis: 'z', n: 18, m: 'glass' }) }); seam(k, [x, 1.5, 2.0], [x, 1.5, 1.08], [1, 0, 0], .014)
    put(k, [x, 1.3, 1.53], [1, 0, 0], () => serial(k, number, .112, { on: cab }))
  })
}

/** A long window right under the gutter: two panes that slide behind each other. It looks along X from the wall at x. */
const slideWindow = (k, x, z, w = .74, y0 = 2.13, y1 = 2.57) => { pane(k, cut([[x, y0, z + w / 2], [x, y0, z - w / 2], [x, y1, z - w / 2], [x, y1, z + w / 2]], .05), [1, 0, 0], .028); beam(k, [x + .02, y0 + .03, z], [x + .02, y1 - .03, z], .03, .012, { m: 'frame', b: 0 }); beam(k, [x + .012, y0 - .035, z - w / 2 - .02], [x + .012, y0 - .035, z + w / 2 + .02], .03, .02) }
/** The left half of the roof, from the gutter to its middle: round shoulders, almost flat on top. */
const shoulder = (w, top) => [[w, top], [w * .993, top + .06], [w * .955, top + .13], [w * .87, top + .19], [w * .72, top + .225], [w * .4, top + .25], [0, top + .258]]
/** The height of that roof at x. */
export const roofAt = (x, w = 1.1, top = 2.66) => { const P = shoulder(w, top); x = Math.abs(x); for (let i = 0; i + 1 < P.length; i++) if (x <= P[i][0] && x >= P[i + 1][0]) return P[i + 1][1] + (P[i][1] - P[i + 1][1]) * (x - P[i + 1][0]) / (P[i][0] - P[i + 1][0]); return top }
/** The closed body of sheet steel, as wide as the lorry and right behind the cab: straight walls, a roof with round shoulders above a gutter, soft edges in front and behind, a slatted air inlet above the cab, a square opening over the wheel, tanks and boxes hung below the floor. From z0 (front) to z1. It returns the ids of its two walls. */
export function houseBody(k, z0, z1, { w = 1.1, top = 2.66, low = .8, axle: za = REAR } = {}) {
  const ids = [], e = .08, a = za + .4, b = za - .72, over = 1.12, S = shoulder(w, top), full = h => [...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]
  const ring = (z, d) => full([[w - d, low + d * .2, z], ...S.map(([x, y]) => [x * (w - d) / w, y - d * (y - top) / .258, z])])
  k.mirror(s => {
    ids.push(panel(k, [[w, top, z0 - e], [w, top, z1 + e], [w, low, z1 + e], [w, low, b], [w, over, b], [w, over, a], [w, low, a], [w, low, z0 - e]], { out: [1, 0, 0], th: .035, inner: 'frame' }).id)
    beam(k, [w + .01, top, z0 - e], [w + .01, top, z1 + e], .03, .022); for (const z of [a, b]) panel(k, [[w, low, z], [w - .5, low, z], [w - .5, over, z], [w, over, z]], { out: [0, 0, z === a ? -1 : 1], th: .01, m: 'frame', inner: null }); panel(k, [[w - .5, low - .1, a], [w - .5, low - .1, b], [w - .5, over, b], [w - .5, over, a]], { out: [1, 0, 0], th: .01, m: 'ink', inner: null })
    // the joints of the sheets, with their rivets
    for (const z of [-.28, za + .4]) { seam(k, [w, low + (z === a ? .32 : 0), z], [w, top - .02, z], [1, 0, 0], .01) } rivets(k, [w, low + .05, z0 - .12], [w, low + .05, a + .06], 16, [1, 0, 0], .012)
  })
  husk(k, [z0 - e, z1 + e].map(z => full(S.map(([x, y]) => [x, y, z]))), { mid: [0, 1.5], crease: .7 })
  for (const [z, d] of [[z0, 1], [z1, -1]]) husk(k, [[z - d * e, 0], [z - d * e * .3, e * .25], [z, e]].map(([q, i]) => ring(q, i)), { mid: [0, 1.7], caps: [false, true], crease: .8 })
  for (const [f, g] of [[z0 - .04, a], [b, z1 + .04]]) k.at(0, low + .02, (f + g) / 2, () => box(k, w * 2 - .08, .04, f - g, { m: 'frame', b: 0 })); k.at(0, over + .02, (a + b) / 2, () => box(k, w * 2 - .08, .04, a - b, { m: 'frame', b: 0 }))
  // the air inlet above the cab: a frame of slats
  k.at(0, top - .06, z0, () => { k.at(0, 0, .004, () => brick(k, .62, .4, .012, { m: 'ink' })); k.one(() => { for (let i = 0; i < 8; i++) k.at(0, -.17 + i * .048, .018, () => brick(k, .6, .022, .022), [.5, 0, 0]); for (const x of [-.31, 0, .31]) k.at(x, 0, .02, () => brick(k, .025, .42, .026)) }) })
  // below the floor on the right: a box and the water tank in their straps; on the left the tank only, for there is the exhaust
  const tank = (s, f, g, h = .3) => k.at(s * .8, low - .02 - h / 2, (f + g) / 2, () => { box(k, .34, h, f - g, { b: .03 }); for (const t of [-.3, .3]) k.at(0, 0, (f - g) * t, () => box(k, .36, h + .02, .04, { m: 'frame', b: .004 })); k.at(s * .175, h * .3, 0, () => box(k, .02, .05, .1, { m: 'metal', b: .005 })) })
  tank(-1, .92, .06, .27); tank(-1, .0, -1.12, .33); tank(1, .0, -1.12, .33); return ids
}

// Bedford OY with a closed headquarters body: a long bonnet that slopes down to a flat front with a grille of netting, round mudguards that stand free, a rounded cab with a screen of two panes bent in the middle, four fat single tyres; right behind it a tall steel box like a small house, higher than the cab, with round shoulders, slats above the cab and long windows under its gutter; on the roof rails, aerials and the rolled tent for its side. Brown with dark round-eared patches.
models['uk-truck-command'] = {
  family: 'uk-command-truck', real: true, paint: BROWN,
  build(rig, u) {
    const camo = [ears([[2.75, 1.05, .3], [2.4, .9, .42], [2.62, 1.42, .16], [1.2, .85, .34], [1.55, .68, .3], [1.05, 1.25, .26], [1.75, 2.2, .26], [1.4, 2.25, .3],
      [.55, 1.05, .42], [.2, 1.3, .34], [-.2, 1.05, .4], [-.55, .8, .3], [-1.35, 1.35, .3], [-1.75, 1.5, .36], [-2.2, 1.3, .4], [-2.6, 1.05, .42], [-3.0, 1.25, .36], [.75, 2.6, .36], [.3, 2.78, .28], [-1.05, 2.75, .32], [-1.4, 2.62, .24], [-3.1, 2.65, .42], [-2.65, 2.8, .26]])]
    roll(rig, [[.86, FRONT, .485, .29], [.86, REAR, .485, .29]], bedfordWheel)
    rig.add('drive', null, k => real(k, () => {
      chassis(k, 2.9, -3.05, .4, .72, { h: .17, cross: [2.6, .9, -.4, -1.4, -2.4, -3.0] }); for (const [z, live] of [[FRONT, false], [REAR, true]]) { k.at(0, live ? .47 : .42, z, () => axle(k, .78, { live, r: .05 })); for (const s of [1, -1]) k.at(s * .48, live ? .56 : .5, z, () => leafSpring(k, 1.15, { arch: .1, n: 4, w: .07 })) }
      k.at(0, .52, 0, () => k.lathe([[0, -1.6], [.045, -1.6], [.045, 1.4], [0, 1.4]], { axis: 'z', m: 'frame', n: 8 })); k.at(0, .62, 2.35, () => box(k, .5, .36, .8, { m: 'frame', b: .05 })); k.at(.62, .55, .95, () => { k.lathe([[0, -.35], [.09, -.33], [.09, .33], [0, .35]], { axis: 'z', m: 'metal', n: 12 }) }); pipe(k, [[.62, .55, .6], [.66, .54, .4], [.86, .5, .28], [1.0, .48, .24]], .03, 'metal', 7)
    }))
    const g = rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      bedfordFront(k)
      const w = 1.1, z0 = 1.0, z1 = -3.16, ids = houseBody(k, z0, z1)
      // the right side: a door in front with its steps and rail, three windows; the left: four windows
      for (const z of [.42, -.55, -1.52, -2.49]) slideWindow(k, w, z); k.at(0, 0, 0, () => { for (const z of [-.5, -1.5, -2.49]) slideWindow(k, w, z) }, [0, 0, 0], [-1, 1, 1])
      put(k, [-w - .002, 1.7, .46], [-1, 0, 0], () => { k.plate(rect(.74, 1.66, .02), .02, { b: .006 }); k.at(.3, .022, -.18, () => box(k, .03, .03, .14, { m: 'metal', b: .006 })); k.one(() => { for (const y of [-.62, 0, .62]) k.at(-.37, .02, y, () => box(k, .09, .024, .05, { b: .004 })) }) }); pane(k, cut([[-w - .02, 1.98, .7], [-w - .02, 1.98, .22], [-w - .02, 2.36, .22], [-w - .02, 2.36, .7]], .06), [-1, 0, 0], .03)
      pipe(k, [[-w, 1.25, .02], [-w - .06, 1.27, .02], [-w - .06, 1.7, .02], [-w, 1.72, .02]], .012, 'metal', 6); for (const y of [.42, .64]) k.at(-w - .02, y, .46, () => box(k, .2, .03, .58, { b: .006 })); for (const z of [.19, .73]) beam(k, [-w - .02, .84, z], [-w - .05, .4, z], .025, .05)
      // the star of the liberation in its ring on both sides, the sign of the branch, the numbers
      for (const [i, s] of [1, -1].entries()) kit(k, [s * (w + .003), 1.55, s > 0 ? -.6 : -.78], [s, 0, 0], () => painted(k, ids[i], () => { mark(k, 'uk', .255 * M); k.lathe([[.29 * M, 0], [.29 * M, .03], [.335 * M, .03], [.335 * M, 0]].reverse(), { n: 30, m: 'accent' }) }))
      // the back: two doors, a window in each, the steps let down, lamps
      for (const s of [1, -1]) { put(k, [s * .37, 1.72, z1 - .004], [0, 0, -1], () => { k.plate(rect(.7, 1.36, .02), .022, { b: .006 }) }); pane(k, cut([[s * .15, 1.95, z1 - .02], [s * .59, 1.95, z1 - .02], [s * .59, 2.28, z1 - .02], [s * .15, 2.28, z1 - .02]], .06), [0, 0, -1], .03); k.at(s * .09, 1.62, z1 - .05, () => box(k, .03, .16, .03, { m: 'metal', b: .006 })); k.one(() => { for (const y of [1.25, 2.12]) k.at(s * .73, y, z1 - .025, () => box(k, .07, .05, .025, { b: .004 })) }); k.at(s * .95, .98, z1 - .04, () => { k.lathe([[0, .03], [.045, .025], [.05, -.02], [0, -.024]].reverse(), { axis: 'z', n: 12 }); k.lathe([[.038, -.024], [0, -.027]].reverse(), { axis: 'z', n: 12, m: 'glass' }) }); pipe(k, [[s * .86, 1.25, z1], [s * .86, 1.27, z1 - .06], [s * .86, 1.75, z1 - .06], [s * .86, 1.77, z1]], .012, 'metal', 6) }
      for (const s of [1, -1]) beam(k, [s * .32, .92, z1 - .01], [s * .32, .42, z1 - .16], .03, .06); for (const [y, d] of [[.72, .1], [.46, .17]]) k.at(0, y, z1 - d, () => box(k, .66, .025, .16, { b: .005 })); k.at(0, .74, z1 + .02, () => { beam(k, [-.8, 0, 0], [.8, 0, 0], .08, .14, { m: 'frame' }) })
      // on the roof: two rails, the ventilators, the tent for the side in its roll, the aerials
      const Y = roofAt
      for (const [a, b] of [[.4, -.75], [-1.5, -2.64]]) { const c = (a + b) / 2, d = (a - b) / 2; for (const [y, r] of [[.19, .013], [.1, .01]]) pipe(k, [[.62, 0, a], [.62, 0, c], [.62, 0, b], [.6, 0, b - .02], [0, 0, b - .02], [-.6, 0, b - .02], [-.62, 0, b], [-.62, 0, c], [-.62, 0, a], [-.6, 0, a + .02], [0, 0, a + .02], [.6, 0, a + .02], [.62, 0, a]].map(([x, , z]) => [x, Y(.62) + y, z]), r, 'main', 5); k.one(() => { for (const s of [1, -1]) for (const t of [-1, 0, 1]) k.at(s * .62, Y(.62) + .09, c + t * d, () => brick(k, .02, .22, .02)); for (const t of [1, -1]) k.at(0, Y(0) + .02, c + t * (d + .02), () => brick(k, .02, .1, .02)) }) }
      for (const z of [.65, -1.1, -2.87]) k.at(0, Y(0) - .01, z, () => { k.lathe([[.2, 0], [.2, .045], [.17, .07], [0, .085]], { n: 20, hi: [1] }) })
      k.at(0, Y(0), -2.2, () => { k.loft([{ y: -.02, p: rect(.62, .7, .04) }, { y: .1, p: rect(.6, .68, .04) }, { y: .13, p: rect(.54, .62, .04), hi: true }], { m: 'trim' }); for (const s of [1, -1]) k.at(s * .2, .0, 0, () => brick(k, .03, .28, .7, { m: 'frame' })) })
      k.at(-.9, 2.925, -1.1, () => { k.lathe([[0, -1.55], [.075, -1.55], [.095, -1.5], [.088, -.8], [.1, 0], [.088, .8], [.095, 1.5], [.075, 1.55], [0, 1.55]], { axis: 'z', m: 'trim', n: 12, soft: true }); k.one(() => { for (const z of [-1.2, -.4, .4, 1.2]) k.lathe([[.09, z - .02], [.108, z - .02], [.108, z + .02], [.09, z + .02]], { axis: 'z', m: 'frame', n: 12 }) }) })
      kit(k, [.88, 2.835, .75], [0, 1, 0], () => aerial(k, 1.25, { r: .03 })); kit(k, [.88, 2.835, -2.95], [0, 1, 0], () => aerial(k, 1.05, { r: .03 }))
    })))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.75 * M, 3.1 * M]] }
    return {}
  },
}
