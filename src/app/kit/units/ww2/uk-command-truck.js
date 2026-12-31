// The British headquarters lorry: a Bedford OY with a closed body like a small house.
import { rect } from '../../shape.js'
import { aerial, coat, lampGuard } from './armour.js'
import { husk } from './de-kubelwagen.js'
import { mark } from './marks.js'
import { M, axle, beam, box, brick, chassis, headlamp, kit, leafSpring, painted, panel, pipe, put, real, rivets, roll, seam, stencil, tire } from './rolling.js'

export const models = {}
const PI = Math.PI, BROWN = { main: '#82774f', frame: '#37342c', trim: '#b39c62', panel: '#48463c', metal: '#85806f', rubber: '#312f2d', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#c9dcd8' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o })
const FRONT = 2.2, REAR = -1.79 // the axles

/** Dark clouds with round ears over the brown, as the British painted their lorries from 1942 on: circles [z, y, r] in metres, seen from the side; they run right across the vehicle. */
export const ears = (list, m = 'panel') => ({ m, grain: .32, f: (x, y, z) => Math.max(...list.map(([a, b, r]) => r * M - Math.hypot(z - a * M, y - b * M))) })
/** The wheel of the Bedford: a deep dish with a ring of ten nuts on a wide low-pressure tyre. */
export const bedfordWheel = (k, r, w) => {
  const h = w / 2, q = r * .56; tire(k, r, w, { tread: 'bar', rim: .54, n: 17 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame' })
  lx(k, [[q, h * .56], [q * 1.05, h * .82], [q * .96, h * .88], [q * .9, h * .74], [q * .82, h * .12], [q * .72, h * .02], [q * .44, h * .0], [q * .4, h * .1], [q * .37, h * .42], [q * .3, h * .5], [q * .16, h * .52], [q * .14, h * .62], [0, h * .64]], { m: 'main', hi: [1, 8] })
  k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(h * .02, Math.cos(a) * q * .58, Math.sin(a) * q * .58, () => lx(k, [[r * .036, 0], [r * .034, r * .05], [r * .02, r * .06], [0, r * .06]], { n: 6, m: i % 2 ? 'metal' : 'main' })) } })
}
/** A pane in its rubber: corners [x, y, z] around it. in: how wide the rubber is. */
export function pane(k, P, out, edge = .022) {
  const c = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length), l = Math.hypot(...out), n = out.map(x => x / l), up = (p, d) => p.map((x, i) => x + n[i] * d), small = P.map(p => { const v = p.map((x, i) => c[i] - x), q = Math.hypot(...v); return p.map((x, i) => x + v[i] / q * edge * 1.35) })
  panel(k, P.map(p => up(p, .012)), { out, th: .014, m: 'frame', inner: null }); panel(k, small.map(p => up(p, .017)), { out, th: .005, m: 'glass', inner: null })
}
/** Cuts the corners of a four-sided pane. */
const cut = (P, t = .12) => P.flatMap((p, i) => { const a = P[(i + 3) % 4], b = P[(i + 1) % 4], to = q => { const d = q.map((x, j) => x - p[j]), l = Math.hypot(...d); return p.map((x, j) => x + d[j] / l * t * .5) }; return [to(a), to(b)] })
/** An outline with round corners, seen from above: from the back b to the front f, half as wide as w, r its corners. It starts in the middle of the back. */
const ringOf = (b, f, w, r, rb = r) => { const o = [[0, b]]; for (const [x, z, a, q] of [[w, b, PI, rb], [w, f, PI / 2, r], [-w, f, 0, r], [-w, b, -PI / 2, rb]]) for (let i = 0; i <= 3; i++) { const t = a - i / 3 * PI / 2; o.push([x - Math.sign(x) * q + Math.sin(t) * q, z - Math.sign(z - (b + f) / 2) * q + Math.cos(t) * q]) } return [...o, [0, b]] }

/** Bonnet, front plate with its grille and lamps, mudguards, bumper with the bar before the grille, and the cab: the front half of every Bedford OY. number: what is on its doors. */
export function bedfordFront(k, { number = '5294168' } = {}) {
  // the bonnet: low in front, it rises and widens to the cab
  const N = [[2.86, 1.355, .67], [2.4, 1.47, .75], [2.0, 1.565, .82]], side = ([z, y, w]) => [[w, .78, z], [w, y - .1, z], [w - .02, y - .055, z], [w - .07, y - .025, z], [w * .5, y, z], [0, y + .012, z]], full = h => [...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]
  husk(k, N.map(s => full(side(s))), { mid: [0, .7], caps: [true, false], capM: 'main' })
  const F = [[-.69, .72], [.69, .72], [.69, 1.25], [.665, 1.315], [.6, 1.35], [0, 1.375], [-.6, 1.35], [-.665, 1.315], [-.69, 1.25]]; panel(k, F.map(([x, y]) => [x, y, 2.885]), { out: [0, 0, 1], th: .03, hi: [3, 4, 5, 6] })
  seam(k, [0, 1.369, 2.84], [0, 1.579, 2.03], [0, 1, .24], .012); k.at(0, 1.385, 2.78, () => k.lathe([[.04, 0], [.04, .025], [.028, .035], [0, .036]], { n: 12, m: 'metal' }))
  // the grille: a net behind a frame with a round top
  const G = [[-.33, .8], [.33, .8], [.33, 1.24], [.29, 1.285], [0, 1.3], [-.29, 1.285], [-.33, 1.24]]; panel(k, G.map(([x, y]) => [x, y, 2.9]), { out: [0, 0, 1], th: .012, m: 'ink', inner: null })
  k.one(() => { for (let i = 1; i < 11; i++) k.at(-.33 + i * .06, 1.04, 2.905, () => brick(k, .012, .48, .01, { m: 'metal' })); for (let i = 0; i < 8; i++) k.at(0, .83 + i * .06, 2.908, () => brick(k, .64, .012, .01, { m: 'metal' })) }); pipe(k, [...G, G[0]].flatMap((p, i, l) => (i + 1 < l.length ? [p, [(p[0] + l[i + 1][0]) / 2, (p[1] + l[i + 1][1]) / 2]] : [p])).map(([x, y]) => [x, y, 2.905]), .015, 'main', 5)
  for (const s of [1, -1]) k.at(s * .52, 1.19, 2.9, () => { k.lathe([[.125, -.02], [.125, .02], [.112, .035], [.105, .03]], { axis: 'z', n: 22, m: s > 0 ? 'metal' : 'main', hi: [1] }); if (s > 0) k.lathe([[.108, .022], [.06, .04], [0, .046]], { axis: 'z', n: 20, m: 'glass', soft: true }); else { k.lathe([[.108, .025], [0, .03]], { axis: 'z', n: 20, m: 'frame' }); k.at(0, 0, .034, () => brick(k, .1, .03, .01, { m: 'glass' })) } })
  // the bumper, the bar on it, the hooks, the plate with the bridge class
  k.at(0, .64, 2.98, () => box(k, 2.08, .17, .06, { b: .015 })); const bar = k.piece; for (const s of [1, -1]) { beam(k, [s * .5, .72, 2.98], [s * .5, 1.03, 3.12], .025, .1); beam(k, [s * .36, .62, 2.96], [s * .36, .62, 2.6], .06, .12, { m: 'frame' }); pipe(k, [[s * .62, .6, 3.0], [s * .62, .55, 3.06], [s * .62, .48, 3.05], [s * .62, .5, 2.99]], .018, 'metal', 6); k.at(s * .95, .8, 2.9, () => { beam(k, [0, -.1, .06], [0, .0, .0], .03, .03); k.lathe([[0, -.05], [.04, -.03], [.045, .03], [.03, .045], [0, .045]], { axis: 'z', n: 12 }); k.lathe([[.032, .044], [0, .05]], { axis: 'z', n: 12, m: 'glass' }) }) } beam(k, [-.55, 1.04, 3.125], [.55, 1.04, 3.125], .09, .035)
  put(k, [.4, .64, 3.012], [0, 0, 1], () => stencil(k, '56749', .09, { on: bar })); put(k, [-.82, .67, 3.015], [0, 0, 1], () => { k.lathe([[.115, 0], [.115, .008], [0, .009]], { n: 22, m: 'trim' }); const id = k.piece; k.at(0, .01, 0, () => stencil(k, '7', .13, { m: 'ink', on: id })) })
  k.mirror(s => {
    // the louvres of the bonnet
    const n = [1, .02, .17]; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const z = 2.73 - c * .22 - r * .012, y = 1.235 + c * .048 - r * .062, x = .67 + (2.86 - z) * .176; put(k, [x + .002, y, z], n, () => { brick(k, .17, .01, .02, { m: 'ink' }); k.at(0, .008, .014, () => brick(k, .175, .014, .012)) }, [0, 1, .24]) }
    // the mudguard: a round arch, bent down at its outer edge
    const L = [[2.93, .7], [2.9, .8], [2.82, .925], [2.68, 1.03], [2.5, 1.09], [2.3, 1.115], [2.08, 1.095], [1.9, 1.02], [1.76, .9], [1.65, .75], [1.56, .6], [1.53, .52]], cross = [[.62, 0], [.88, 0], [.99, .015], [1.055, .055], [1.075, .11], [1.077, .15]]
    husk(k, L.map(([z, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; return cross.map(([x, h]) => [x, y - ny * h, z - nz * h]) }), { mid: [.8, .55, 2.2], th: .014, crease: .8 })
    k.at(.9, .5, 1.3, () => { box(k, .36, .03, .66, { b: .006 }); k.at(0, .018, 0, () => k.one(() => { for (let i = 0; i < 5; i++) k.at(-.12 + i * .06, 0, 0, () => brick(k, .02, .008, .6, { m: 'frame' })) })) }); for (const z of [1.12, 1.48]) beam(k, [.45, .56, z], [.85, .49, z], .03, .04, { m: 'frame' })
  })
  // the cab: round shoulders, a roof like a loaf, the screen in two panes, a door on each side
  const R = [[.72, 1.05, 2.06, .885, .1], [1.5, 1.05, 2.06, .885, .1], [1.565, 1.05, 2.035, .878, .12], [1.8, 1.055, 1.935, .845, .14], [2.0, 1.07, 1.845, .805, .16], [2.085, 1.1, 1.79, .765, .18], [2.145, 1.16, 1.69, .68, .2], [2.175, 1.26, 1.57, .52, .2], [2.185, 1.38, 1.46, .3, .03]]
  husk(k, R.map(([y, b, f, w, r]) => ringOf(b, f, w, r, Math.min(r, .1)).map(([x, z]) => [x, y, z])), { mid: [0, 1.2, 1.5], crease: .75 }); const cab = k.piece; k.at(0, 2.184, 1.42, () => k.plate(rect(.58, .07), .006, { b: 0 }))
  const wx = y => .885 - Math.max(0, y - 1.52) * .165, wz = y => 2.055 - (y - 1.52) * .43
  for (const s of [1, -1]) { pane(k, cut([[s * .035, 1.6, wz(1.6)], [s * .72, 1.6, wz(1.6) - .01], [s * .665, 1.985, wz(1.985)], [s * .035, 1.985, wz(1.985)]]), [0, .4, 1]); pane(k, cut([[s * wx(1.59), 1.59, 1.86], [s * wx(1.59), 1.59, 1.2], [s * wx(1.96), 1.96, 1.23], [s * wx(1.96), 1.96, 1.74]]), [s, .165, 0]) }
  beam(k, [0, 1.99, wz(1.99) + .02], [.24, 1.7, wz(1.7) + .03], .012, .012, { m: 'ink', b: 0 }); beam(k, [-.3, 1.99, wz(1.99) + .02], [-.42, 1.7, wz(1.7) + .03], .012, .012, { m: 'ink', b: 0 })
  k.at(0, 2.17, 1.45, () => { k.lathe([[.3, -.02], [.3, .05], [.28, .065]], { n: 24, hi: [1] }); k.lathe([[.285, .06], [.2, .085], [0, .095]], { n: 24, m: 'trim' }) })
  k.mirror(s => {
    const x = .8875; for (const [a, b] of [[[1.94, .78], [1.94, 1.53]], [[1.13, .78], [1.13, 1.56]], [[1.94, .78], [1.13, .78]]]) seam(k, [x, a[1], a[0]], [x, b[1], b[0]], [1, 0, 0], .012); k.at(x + .02, 1.45, 1.2, () => { box(k, .025, .025, .13, { m: 'metal', b: .006 }); k.at(-.015, 0, .04, () => brick(k, .03, .02, .02, { m: 'metal' })) }); k.one(() => { for (const y of [.95, 1.42]) k.at(x + .005, y, 1.95, () => box(k, .03, .1, .04, { b: .006 })) })
    pipe(k, [[.84, 1.93, 1.78], [1.0, 1.95, 1.95], [1.06, 1.93, 2.0]], .01, 'metal', 5); k.at(1.06, 1.82, 2.0, () => box(k, .13, .2, .03, { m: 'frame', b: .006 }))
    put(k, [x, 1.2, 1.53], [1, 0, 0], () => { k.at(-.035 * s, 0, 0, () => stencil(k, number, .115, { on: cab })); painted(k, cab, () => { for (const [a, b, w, h] of [[.3, 0, .02, .115], [.278, -.049, .06, .018]]) k.at(a * s, .004, b, () => brick(k, w, .003, h, { m: 'accent' })) }) })
  })
}

/** A window of the body with its flap propped open above it: it looks along X from the wall at x. */
const flapWindow = (k, x, z, y0 = 1.95, y1 = 2.42, w = .54) => {
  pane(k, cut([[x, y0, z + w / 2], [x, y0, z - w / 2], [x, y1, z - w / 2], [x, y1, z + w / 2]], .06), [1, 0, 0], .03); panel(k, [[x + .01, y1 + .05, z + w / 2 + .04], [x + .01, y1 + .05, z - w / 2 - .04], [x + .125, y1 - .075, z - w / 2 - .04], [x + .125, y1 - .075, z + w / 2 + .04]], { out: [.5, 1, 0], th: .014, hi: [2] })
  for (const s of [1, -1]) pipe(k, [[x + .1, y1 - .06, z + s * (w / 2 + .02)], [x + .01, y1 - .2, z + s * (w / 2 + .02)]], .009, 'metal', 5)
}
/** The closed body, as wide as the lorry: straight walls, a canvas roof bent over it with a gutter, windows under flaps, a door in front on the right side and two at the back, lockers below the floor, an arch over the wheel. from z0 (front) to z1. */
export function houseBody(k, z0, z1, { w = 1.1, floor = 1.04, top = 2.72, low = .62, axle: za = REAR } = {}) {
  const l = z0 - z1, arch = Array.from({ length: 9 }, (_, i) => { const a = -1.32 + i / 8 * 2.64; return [za + Math.sin(a) * .66, .42 + Math.cos(a) * .68] }), ids = []
  k.mirror(s => {
    ids.push(panel(k, [[w, top, z0], [w, top, z1], [w, .86, z1], ...arch.map(([z, y]) => [w, Math.max(y, .6), z]), [w, low, za + .72], [w, low, z0 - .42], [w, floor, z0 - .3], [w, floor, z0]], { out: [1, 0, 0], th: .04, inner: 'frame' }).id)
    pipe(k, arch.map(([z, y]) => [w + .004, Math.max(y, .6), z]), .014); panel(k, [...arch.map(([z, y]) => [w - .02, Math.max(y, .58) - .0, z])], { out: [-1, 0, 0], th: .01, m: 'ink', inner: 'ink' })
    // corner posts, the belt under the windows, the gutter of the roof
    for (const z of [z0 - .03, z1 + .03]) beam(k, [w + .004, floor, z], [w + .004, top, z], .03, .07, { up: [0, 0, 1] }); beam(k, [w + .006, floor + .02, z0], [w + .006, floor + .02, z1], .025, .05); beam(k, [w + .02, top - .015, z0 + .02], [w + .02, top - .015, z1 - .02], .05, .035)
    for (const [i, a] of [.12, -.42, -.96].entries()) { put(k, [w + .004, .83, a], [1, 0, 0], () => { box(k, .5, .022, .34, { b: .008 }); k.at(0, .018, .09, () => box(k, .09, .018, .03, { m: 'metal', b: .004 })) });  }
  })
  // front and back
  panel(k, [[w, floor, z0], [-w, floor, z0], [-w, top, z0], [w, top, z0]], { out: [0, 0, 1], inner: null }); panel(k, [[w, .86, z1], [-w, .86, z1], [-w, top, z1], [w, top, z1]], { out: [0, 0, -1], inner: null }); k.at(0, floor - .02, (z0 + z1) / 2, () => box(k, w * 2 - .1, .06, l - .06, { m: 'frame', b: 0 })); k.at(0, .8, z0 - .42, () => box(k, w * 2 - .08, .36, .03, { m: 'frame', b: 0 }))
  // the roof: canvas stretched over bent wood, its edge nailed down
  const bow = [[-w - .02, top + .0], [-w, top + .055], [-w * .82, top + .14], [-w * .45, top + .205], [0, top + .225], [w * .45, top + .205], [w * .82, top + .14], [w, top + .055], [w + .02, top + .0]], rows = [[z0 + .03, 0], [z0 - .02, 1], [z1 + .02, 1], [z1 - .03, 0]].map(([z, t]) => bow.map(([x, y]) => [x * (t ? 1 : .985), y - (t ? 0 : .025), z])); husk(k, rows, { mid: [0, 1.5], caps: [true, true], capM: 'trim', m: 'trim', crease: .7 })
  return ids
}

// Bedford OY with a closed headquarters body: a long bonnet that slopes down to a flat front with a grille of netting, round mudguards that stand free, a rounded cab with two panes, single big tyres; behind it a tall box like a small house, higher than the cab, with windows under open flaps, a side door, a canvas roof with rails, aerials and the rolled tent for its side. Brown with dark round-eared patches.
models['uk-truck-command'] = {
  family: 'uk-command-truck', real: true, paint: BROWN,
  build(rig, u) {
    const camo = [ears([[2.75, 1.05, .3], [2.4, .9, .42], [2.62, 1.42, .16], [1.2, .85, .34], [1.55, .68, .3], [1.05, 1.25, .26], [1.75, 2.2, .26], [1.4, 2.25, .3],
      [.55, 1.05, .42], [.2, 1.3, .34], [-.2, 1.05, .4], [-.55, .8, .3], [-1.35, 1.35, .3], [-1.75, 1.5, .36], [-2.2, 1.3, .4], [-2.6, 1.05, .42], [-3.0, 1.25, .36], [.75, 2.6, .36], [.3, 2.78, .28], [-1.05, 2.75, .32], [-1.4, 2.62, .24], [-3.1, 2.65, .42], [-2.65, 2.8, .26]])]
    roll(rig, [[.86, FRONT, .47, .28], [.86, REAR, .47, .28]], bedfordWheel)
    rig.add('drive', null, k => real(k, () => {
      chassis(k, 2.9, -3.05, .4, .72, { h: .17, cross: [2.6, .9, -.4, -1.4, -2.4, -3.0] }); for (const [z, live] of [[FRONT, false], [REAR, true]]) { k.at(0, live ? .47 : .42, z, () => axle(k, .78, { live, r: .05 })); for (const s of [1, -1]) k.at(s * .48, live ? .56 : .5, z, () => leafSpring(k, 1.15, { arch: .1, n: 4, w: .07 })) }
      k.at(0, .52, 0, () => k.lathe([[0, -1.6], [.045, -1.6], [.045, 1.4], [0, 1.4]], { axis: 'z', m: 'frame', n: 8 })); k.at(0, .62, 2.35, () => box(k, .5, .36, .8, { m: 'frame', b: .05 })); k.at(.62, .55, .95, () => { k.lathe([[0, -.35], [.09, -.33], [.09, .33], [0, .35]], { axis: 'z', m: 'metal', n: 12 }) }); pipe(k, [[.62, .55, .6], [.66, .54, .4], [.86, .5, .28], [1.0, .48, .24]], .03, 'metal', 7)
    }))
    const g = rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      bedfordFront(k)
      const w = 1.1, z0 = .7, z1 = -3.16, ids = houseBody(k, z0, z1)
      // the spare wheel stands between the cab and the body
      k.at(-.42, 1.38, .885, () => bedfordWheel(k, .45, .24), [0, PI / 2, 0]); k.at(.6, 1.25, .88, () => box(k, .5, .42, .26, { b: .02 }))
      // the right side: a door with its step and rail, three windows; the left: four windows
      k.at(0, 0, 0, () => { for (const z of [-.72, -1.52, -2.32]) flapWindow(k, w, z); flapWindow(k, w, .12) }); k.at(0, 0, 0, () => { for (const z of [-.92, -1.72, -2.5]) flapWindow(k, w, z) }, [0, 0, 0], [-1, 1, 1])
      put(k, [-w - .004, 1.72, .12], [-1, 0, 0], () => { k.plate(rect(.72, 1.26, .02), .022, { b: .006 }); k.at(-.29, .022, -.12, () => box(k, .03, .03, .14, { m: 'metal', b: .006 })); k.one(() => { for (const y of [-.45, .3]) k.at(.36, .02, y, () => box(k, .08, .024, .05, { b: .004 })) }) }); pane(k, cut([[-w - .022, 1.95, .36], [-w - .022, 1.95, -.12], [-w - .022, 2.26, -.12], [-w - .022, 2.26, .36]], .06), [-1, 0, 0], .03)
      pipe(k, [[-w, 1.25, -.3], [-w - .06, 1.27, -.3], [-w - .06, 1.7, -.3], [-w, 1.72, -.3]], .012, 'metal', 6); for (const y of [.5, .78]) { k.at(-w - .0, y - .02, .12, () => box(k, .2, .03, .6, { b: .006 })) } for (const z of [-.14, .38]) beam(k, [-w - .02, .98, z], [-w - .06, .46, z], .025, .04)
      // the star of the liberation in its ring on both sides, the sign of the branch, the numbers
      for (const [i, s] of [1, -1].entries()) kit(k, [s * (w + .003), 1.5, s > 0 ? -.5 : -.78], [s, 0, 0], () => painted(k, ids[i], () => { mark(k, 'uk', .255 * M); k.lathe([[.29 * M, 0], [.29 * M, .03], [.335 * M, .03], [.335 * M, 0]].reverse(), { n: 30, m: 'accent' }) }))
      // the back: two doors, a window in each, the steps let down, lamps
      for (const s of [1, -1]) { put(k, [s * .37, 1.72, z1 - .004], [0, 0, -1], () => { k.plate(rect(.7, 1.36, .02), .022, { b: .006 }) }); pane(k, cut([[s * .15, 1.95, z1 - .02], [s * .59, 1.95, z1 - .02], [s * .59, 2.28, z1 - .02], [s * .15, 2.28, z1 - .02]], .06), [0, 0, -1], .03); k.at(s * .09, 1.62, z1 - .05, () => box(k, .03, .16, .03, { m: 'metal', b: .006 })); k.one(() => { for (const y of [1.25, 2.12]) k.at(s * .73, y, z1 - .025, () => box(k, .07, .05, .025, { b: .004 })) }); k.at(s * .95, .98, z1 - .04, () => { k.lathe([[0, .03], [.045, .025], [.05, -.02], [0, -.024]].reverse(), { axis: 'z', n: 12 }); k.lathe([[.038, -.024], [0, -.027]].reverse(), { axis: 'z', n: 12, m: 'glass' }) }); pipe(k, [[s * .86, 1.25, z1], [s * .86, 1.27, z1 - .06], [s * .86, 1.75, z1 - .06], [s * .86, 1.77, z1]], .012, 'metal', 6) }
      for (const s of [1, -1]) beam(k, [s * .32, .92, z1 - .01], [s * .32, .42, z1 - .16], .03, .06); for (const [y, d] of [[.72, .1], [.46, .17]]) k.at(0, y, z1 - d, () => box(k, .66, .025, .16, { b: .005 })); k.at(0, .74, z1 + .02, () => { beam(k, [-.8, 0, 0], [.8, 0, 0], .08, .14, { m: 'frame' }) })
      // on the roof: two rails, the ventilators, the tent for the side in its roll, the aerials
      const Y = x => 2.945 - Math.abs(x / 1.1) ** 2.2 * .17
      for (const [a, b] of [[.45, -.65], [-1.55, -2.85]]) { const c = (a + b) / 2, d = (a - b) / 2; for (const [y, r] of [[.19, .013], [.1, .01]]) pipe(k, [[.62, 0, a], [.62, 0, c], [.62, 0, b], [.6, 0, b - .02], [0, 0, b - .02], [-.6, 0, b - .02], [-.62, 0, b], [-.62, 0, c], [-.62, 0, a], [-.6, 0, a + .02], [0, 0, a + .02], [.6, 0, a + .02], [.62, 0, a]].map(([x, , z]) => [x, Y(.62) + y, z]), r, 'main', 5); k.one(() => { for (const s of [1, -1]) for (const t of [-1, 0, 1]) k.at(s * .62, Y(.62) + .09, c + t * d, () => brick(k, .02, .22, .02)); for (const t of [1, -1]) k.at(0, Y(0) + .02, c + t * (d + .02), () => brick(k, .02, .1, .02)) }) }
      k.at(-.05, Y(0), -1.1, () => { k.lathe([[.1, -.02], [.1, .06]], { n: 14 }); k.lathe([[.1, .05], [.17, .055], [.16, .1], [.08, .15], [0, .16]], { n: 18, hi: [1] }) }); k.at(.0, Y(0), -2.2, () => { k.loft([{ y: -.02, p: rect(.62, .7, .04) }, { y: .1, p: rect(.6, .68, .04) }, { y: .13, p: rect(.54, .62, .04), hi: true }], { m: 'trim' }); for (const s of [1, -1]) k.at(s * .2, .0, 0, () => brick(k, .03, .28, .7, { m: 'frame' })) })
      k.at(-.94, 2.94, -1.2, () => { k.lathe([[0, -1.55], [.075, -1.55], [.095, -1.5], [.088, -.8], [.1, 0], [.088, .8], [.095, 1.5], [.075, 1.55], [0, 1.55]], { axis: 'z', m: 'trim', n: 12, soft: true }); k.one(() => { for (const z of [-1.2, -.4, .4, 1.2]) k.lathe([[.09, z - .02], [.108, z - .02], [.108, z + .02], [.09, z + .02]], { axis: 'z', m: 'frame', n: 12 }) }) })
      kit(k, [.88, 2.83, .5], [0, 1, 0], () => aerial(k, 1.25, { r: .03 })); kit(k, [.88, 2.83, -2.95], [0, 1, 0], () => aerial(k, 1.05, { r: .03 }))
    })))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.75 * M, 3.1 * M]] }
    return {}
  },
}
