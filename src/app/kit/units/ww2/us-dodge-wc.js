// The Dodge 3/4-ton trucks of the WC series: one front, one frame and one wheel for all of them, with an open bed (WC-51) or a closed ambulance body (WC-54).
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, skin, sub, unit } from '../../forms.js'
import { bedroll, begin, jerrycan, tool } from './armour.js'
import { M, axle, beam, bent, bow, box, brick, browning50, headlamp, kit, leafSpring, pack, painted, panel, pipe, put, real, rivets, roll, seam, seat, spareWheel, steeringWheel, tire } from './rolling.js'
import { arcBand, signs } from './us-greyhound.js'
import { flatMark } from './us-jeep.js'

export const models = {}
const PI = Math.PI
export const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 24, ...o }), ringed = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }

/** Sheet metal over rows of points [x, y, z], open at its ends and below, so that one can look into a cab or a body. inner: the colour of its inside. soft: its folds are round. hi: strips (from point j to j + 1) that are worn edges. It gives its id. */
export function shell(k, R, { m = 'main', inner = m, soft = true, hi = [], th = .012 } = {}) {
  begin(k, m); const n = R[0].length, F = R.slice(0, -1).map((r, i) => { const c = mean([mean(r), mean(R[i + 1])]); return r.slice(0, -1).map((A, j) => { const [B, C, D] = [r[j + 1], R[i + 1][j + 1], R[i + 1][j]], N = unit(cross(sub(C, A), sub(D, B))), s = dot(N, sub(mean([A, B, C, D]), c)) < 0 ? -1 : 1; return { P: [A, B, C, D], N: N.map(x => x * s), s } }) })
  const at = (i, j) => unit([0, 1, 2].map(q => [i - 1, i].reduce((v, a) => v + [j - 1, j].reduce((w, b) => w + (F[a]?.[b]?.N[q] ?? 0), 0), 0))), quad = (P, N, s, h) => (s > 0 ? k.quad(...P, N, undefined, h) : k.quad(...[...P].reverse(), [...N].reverse(), undefined, h))
  F.forEach((row, i) => row.forEach((f, j) => { const N = soft ? [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)] : [f.N, f.N, f.N, f.N]; k.s = SLOTS.indexOf(m); quad(f.P, N, f.s, hi.includes(j) ? 1 : 0); k.s = SLOTS.indexOf(inner); quad(f.P.map(p => p.map((x, q) => x - f.N[q] * th)), N.map(v => v.map(x => -x)), -f.s, 0) })); return k.piece
}

// ================================================================ what all Dodges of the series share. Metres; the front axle stands at z = AXLE
export const AXLE = 1.245
/** The wheel: 9.00-16 tyre on a combat rim. A flat ring with ten bolts holds the tyre; behind it a domed disc with five openings, five nuts and the round flange of the hub. */
export function dodgeWheel(k, r, w, { driven = true } = {}) {
  const h = w / 2; tire(k, r, w, { tread: 'bar', rim: .54, n: 20 }); lx(k, [[0, -h * .5], [r * .3, -h * .5], [r * .54, -h * .74]], { m: 'frame', n: 20 })
  lx(k, [[r * .54, h * .6], [r * .55, h * .82], [r * .525, h * .86], [r * .505, h * .68], [r * .385, h * .64], [r * .37, h * .3]], { m: 'main', n: 26, hi: [1] })
  lx(k, [[r * .37, h * .3], [r * .33, h * .24]], { m: 'frame', n: 26 })
  lx(k, [[r * .345, h * .2], [r * .325, h * .5], [r * .285, h * .74], [r * .21, h * .8], [r * .15, h * .8], [r * .15, h * .98], [r * .135, h * 1.02], [r * .08, h * 1.02], ...(driven ? [[r * .075, h * 1.2], [r * .06, h * 1.24], [0, h * 1.24]] : [[r * .07, h * 1.08], [0, h * 1.08]])], { m: 'main', n: 22, hi: [2] })
  k.one(() => ringed(5, a => k.at(h * .34, Math.cos(a) * r * .352, Math.sin(a) * r * .352, () => k.at(0, 0, 0, () => lx(k, [[1, 0], [0, 0]], { n: 10, m: 'ink' }), [a, 0, 0], [1, r * .024, r * .085])), .2))
  k.one(() => ringed(10, a => k.at(h * .65, Math.cos(a) * r * .445, Math.sin(a) * r * .445, () => lx(k, [[r * .024, 0], [r * .022, r * .024], [0, r * .028]], { n: 6, m: 'main' })), .15))
  k.one(() => ringed(5, a => k.at(h * .79, Math.cos(a) * r * .212, Math.sin(a) * r * .212, () => lx(k, [[r * .036, 0], [r * .032, r * .036], [0, r * .04]], { n: 6, m: 'metal' })), .5))
  k.one(() => ringed(8, a => k.at(h * 1.02, Math.cos(a) * r * .115, Math.sin(a) * r * .115, () => lx(k, [[r * .015, 0], [r * .014, r * .014], [0, r * .016]], { n: 5, m: 'metal' }))))
}
/** The spare: it hangs with its inner side out, a deep bowl with five oval openings and one nut on its plate. */
export function dodgeSpare(k, r, w) {
  const h = w / 2; tire(k, r, w, { tread: 'bar', rim: .54, n: 20 }); lx(k, [[0, -h * .8], [r * .5, -h * .76]], { m: 'ink', n: 20 })
  lx(k, [[r * .54, h * .6], [r * .55, h * .82], [r * .52, h * .86], [r * .49, h * .6], [r * .46, h * .1], [r * .42, -h * .16], [r * .36, -h * .34], [r * .22, -h * .56], [r * .2, -h * .5], [0, -h * .5]], { m: 'main', n: 26, hi: [1] })
  k.one(() => ringed(5, a => k.at(-h * .405, Math.cos(a) * r * .32, Math.sin(a) * r * .32, () => k.at(0, 0, 0, () => lx(k, [[1, 0], [0, 0]], { n: 12, m: 'ink' }), [a, 0, 0], [1, r * .05, r * .085])), .1))
  k.at(-h * .5, 0, 0, () => { lx(k, [[r * .16, 0], [r * .15, .008], [0, .008]], { m: 'frame', n: 16 }); lx(k, [[r * .05, 0], [r * .045, .03], [r * .02, .03], [r * .018, .05], [0, .05]], { m: 'metal', n: 8 }) })
}
/** The four wheels, with axles and springs. rear: where the rear axle stands. at: how far the whole car is moved along z. */
export function dodgeWheels(rig, { rear = -AXLE, at = 0 } = {}) {
  roll(rig, [[.822, AXLE + at, .455, .25]], (k, r, w) => dodgeWheel(k, r, w)); roll(rig, [[.822, rear + at, .455, .25]], (k, r, w) => dodgeWheel(k, r, w, { driven: false }), { steer: 99 })
  rig.add('drive', null, k => real(k, () => k.at(0, 0, at, () => {
    k.at(0, .455, AXLE, () => axle(k, .72, { off: -.2, r: .045 })); k.at(0, .455, rear, () => axle(k, .72, { r: .045 }))
    for (const s of [1, -1]) { k.at(s * .39, .53, AXLE, () => leafSpring(k, 1.0, { arch: .05, n: 4 })); k.at(s * .575, .53, rear - .08, () => leafSpring(k, 1.3, { arch: .06, n: 4 })) }
    // the drag link, the tie rod in front, the shafts to both axles from the gearbox in the middle
    pipe(k, [[.66, .43, AXLE + .16], [-.66, .43, AXLE + .16]], .016, 'frame', 5); pipe(k, [[-.2, .47, AXLE - .2], [-.2, .62, .02]], .03, 'frame', 7); pipe(k, [[0, .48, rear + .2], [-.02, .62, -.32]], .03, 'frame', 7)
  })))
}
/** The frame: two rails that spread behind the cab, cross members, gearbox, exhaust, the bent bumpers behind and the hook between them. rear: the rear axle. end: where the rails stop. */
export function dodgeFrame(k, { rear = -AXLE, end = -2.26, bumpers = true, signs: text = [], tank = true } = {}) {
  const y = .67, o = { m: 'frame' }, ids = []
  for (const s of [1, -1]) { beam(k, [s * .39, y, 1.8], [s * .39, y, .28], .055, .15, o); beam(k, [s * .39, y, .3], [s * .485, y, -.6], .055, .15, o); beam(k, [s * .485, y, -.58], [s * .485, y, end], .055, .15, o) }
  for (const [z, w, l] of [[1.52, .39, .07], [.34, .39, .08], [-.28, .44, .2], [-.62, .485, .12], [rear - .25, .485, .06], [end + .03, .485, .06]]) k.at(0, y, z, () => box(k, w * 2, .11, l, { m: 'frame', b: .008 }))
  // the engine and its sump, the gearbox, the transfer case; the silencer and its tail to the right in front of the rear wheel
  k.at(0, .78, 1.05, () => box(k, .5, .42, .8, { m: 'frame', b: .03 })); k.at(0, .52, 1.05, () => box(k, .3, .16, .5, { m: 'frame', b: .03 })); k.at(0, .62, .42, () => box(k, .34, .26, .5, { m: 'frame', b: .03 })); k.at(-.08, .58, -.14, () => box(k, .42, .26, .26, { m: 'frame', b: .03 }))
  k.at(-.3, .53, -.3, () => k.lathe([[0, 0], [.03, 0], [.07, .02], [.07, .46], [.03, .48], [0, .48]], { axis: 'z', m: 'frame', n: 12 })); pipe(k, [[-.3, .53, -.3], [-.36, .53, -.42], [-.62, .52, -.56], [-.86, .5, -.66]], .025, 'frame', 7)
  if (tank) k.at(0, .62, rear - .52, () => box(k, .84, .24, .48, { m: 'frame', b: .04 }))
  // the hook for a trailer and its lock
  k.at(0, .66, end, () => { k.at(0, 0, -.03, () => box(k, .15, .13, .05, { b: .01 })); k.at(0, 0, -.05, () => k.lathe([[0, -.09], [.03, -.09], [.035, 0]], { axis: 'z', m: 'metal', n: 10 })); pipe(k, [[0, .03, -.1], [0, .05, -.15], [0, .02, -.2], [0, -.03, -.19], [0, -.045, -.14]], .017, 'metal', 6); pipe(k, [[0, .055, -.11], [0, .075, -.16], [0, .04, -.2]], .012, 'metal', 5) })
  if (bumpers) for (const s of [1, -1]) {
    // a band bent into a loop: its long face looks back
    const P = [[.515, .03], [.53, -.1], [.518, -.15], [.485, -.17], [.305, -.17], [.272, -.15], [.26, -.1], [.36, .03]].map(([x, z]) => [s * x, z + end + .02])
    for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], o = [b[1] - a[1], a[0] - b[0]].map(v => v * -s); ids[s > 0 ? 0 : 1] = i === 3 ? panel(k, [[a[0], .75, a[1]], [a[0], .6, a[1]], [b[0], .6, b[1]], [b[0], .75, b[1]]], { out: [o[0], 0, o[1]], th: .012, hi: [3] }).id : (panel(k, [[a[0], .75, a[1]], [a[0], .6, a[1]], [b[0], .6, b[1]], [b[0], .75, b[1]]], { out: [o[0], 0, o[1]], th: .012, hi: [3] }), ids[s > 0 ? 0 : 1]) }
    const L = text[s > 0 ? 0 : 1] ?? []; L.forEach((q, i) => put(k, [s * .395, L.length > 1 ? .705 - i * .06 : .675, end - .151], [0, 0, -1], () => signs(k, q, L.length > 1 ? .04 : .06, { on: ids[s > 0 ? 0 : 1] })))
  }
}
/** The bumper of trucks without a winch: one channel across, lower and swept back at its ends, on the two horns of the frame with their hooks. text: what is painted on its right and its left end, around the places at, h high. star: a white star in its middle. */
export function dodgeBumper(k, { text = ['', ''], star = true, at = [-.42, .44], h = .066 } = {}) {
  const S = [[0, 1.865, .59, .81, .1], [.3, 1.865, .59, .81, .1], [.54, 1.86, .59, .81, .09], [.69, 1.84, .595, .795, .07], [.79, 1.805, .605, .77, .045], [.832, 1.775, .615, .755, .025]], all = [...S.slice(1).reverse().map(([x, ...r]) => [-x, ...r]), ...S]
  skin(k, all.map(([x, z, a, b, d]) => [[x, a, z - d], [x, a, z - .012], [x, a + .012, z], [x, b - .012, z], [x, b, z - .012], [x, b, z - d], [x, b - .012, z - d], [x, b - .014, z - .02], [x, a + .014, z - .02], [x, a + .012, z - d], [x, a, z - d]]), { hi: [3] }); const id = k.piece
  if (star) kit(k, [0, .7, 1.866], [0, 0, 1], () => painted(k, id, () => flatMark(k, 'us', .075 * M))); put(k, [at[0], .7, 1.8655], [0, 0, 1], () => signs(k, text[0], h, { on: id })); put(k, [at[1], .7, 1.8655], [0, 0, 1], () => signs(k, text[1], h, { on: id }))
  for (const s of [1, -1]) { rivets(k, [s * .33, .812, 1.81], [s * .45, .812, 1.81], 2, [0, 1, 0], .014); pipe(k, [[s * .39, .75, 1.7], [s * .39, .84, 1.7], [s * .39, .885, 1.735], [s * .39, .87, 1.79], [s * .39, .83, 1.8]], .02, 'metal', 7) }
}
const side = z => lerp(.362, .585, (1.7 - z) / .98) // half the width of the hood at z
const crown = z => lerp(1.335, 1.418, (1.6 - z) / .88) // and its height in the middle
/** The front: hood with its fixed nose, louvred sides, the grille of eleven bars with the lamps in their guards beside it, both fenders and the cowl. number: on the sides of the hood, under "U.S.A.". star: its size on the hood, 0 for none, starAt: where its middle is. circle: a white ring round it. cowl: false leaves out what is behind the hood, for a closed cab. It gives the id of the hood. */
export function dodgeFront(k, { number = '', star = .3, starAt = 1.08, army = 'us', mirror = true, cowl = true, circle = false } = {}) {
  const ring = (z, w, y, low, r = .075) => [[w, low], [w + .003, y - r], [w - r * .28, y - r * .28], [w - r, y - .006], [w * .4, y + .006], [0, y + .01], [-w * .4, y + .006], [r - w, y - .006], [r * .28 - w, y - r * .28], [-w - .003, y - r], [-w, low]].map(([x, h]) => [x, h, z])
  const low = z => lerp(1.232, 1.298, (1.7 - z) / .98), R = z => ring(z, side(z), crown(z), low(z))
  // the nose rolls down to the grille; the two leaves of the hood behind it meet in the middle
  skin(k, [ring(1.752, .33, 1.24, 1.228, .012), ring(1.755, .352, 1.262, 1.228, .03), ring(1.742, .36, 1.292, 1.229, .05), ring(1.71, .362, 1.314, 1.231, .064), ring(1.65, .371, 1.33, 1.235), R(1.505)], { soft: true }); skin(k, [R(1.497), R(1.1), R(.725)], { soft: true }); const lid = k.piece
  for (const [a, b] of star ? [[1.49, starAt + star], [starAt - star * .84, .73]] : [[1.49, .73]]) seam(k, [0, crown(a) + .004, a], [0, crown(b) + .004, b], [0, 1, 0], .007); k.at(0, crown(1.57) + .008, 1.57, () => k.lathe([[0, -.01], [.055, -.01], [.058, .016], [.05, .026], [0, .03]], { m: 'main', n: 16, hi: [2] }))
  if (star) kit(k, [0, crown(starAt) + .008, starAt], [0, .996, .09], () => painted(k, lid, () => { flatMark(k, army, star * (circle ? .84 : 1) * M); if (circle) for (let i = 0; i < 4; i++) arcBand(k, star * .88 * M, star * 1.02 * M, i * PI / 2, (i + 1) * PI / 2) }))
  k.mirror(s => {
    const n = unit([.976, 0, .222]), at = (z, y, o = 0) => [side(z) + o * n[0], y, z + o * n[2]]
    // the catches for the folded screen of the open trucks: a loop on top, a sprung handle on the shoulder
    if (cowl) k.at(side(1.12) - .1, crown(1.12) + .0, 1.12, () => { pipe(k, [[-.045, 0, 0], [-.045, .045, 0], [.045, .045, 0], [.045, -.004, 0]], .008, 'main', 5); box(k, .12, .006, .035, { b: 0 }) }); if (cowl) k.at(side(1.04) - .028, crown(1.04) - .004, 1.04, () => { box(k, .03, .035, .09, { m: 'metal', b: .006 }); k.at(0, .024, 0, () => k.rod(.008, .1, { axis: 'z', m: 'metal', n: 6 }), [0, .5, 0]) })
    rivets(k, at(1.46, low(1.46) + .022), at(.78, low(.78) + .022), 12, n, .007); seam(k, at(1.5, low(1.5)), at(.74, low(.74)), n, .009)
    // the side below it with three pairs of louvres, its own catches, and the black room between it and the fender
    const P = panel(k, [at(1.7, 1.232), at(.725, 1.297), at(.725, .72), at(1.7, .8)], { out: n, th: .015, inner: 'frame' })
    for (const z of [1.325, 1.11, .895]) for (const y of [0, .046]) put(k, at(z, lerp(1.158, 1.182, (1.4 - z) / .5) + y, 0), n, () => k.loft([{ y: 0, p: rect(.155, .03, .012) }, { y: .012, p: rect(.148, .02, .009) }, { y: .017, p: rect(.13, .008, .004), hi: true }], { m: 'main', low: false }))
    put(k, at(.79, 1.1), n, () => { box(k, .035, .02, .05, { m: 'metal', b: .004 }); k.at(0, .012, -.03, () => k.rod(.008, .05, { axis: 'z', m: 'metal', n: 6 })) })
    // the headlamp, on the left with the big blackout lamp beside it, a small marker lamp; their guard
    k.at(.5, 1.1, 1.63, () => headlamp(k, .088, { foot: .035, rim: 'main' })); if (s > 0) { k.at(.675, 1.095, 1.6, () => { k.lathe([[0, -.09], [.03, -.085], [.058, -.05], [.066, 0], [.066, .025], [.058, .03]], { axis: 'z', n: 16, soft: true }); k.lathe([[.058, .022], [0, .022]], { axis: 'z', m: 'frame', n: 16 }); k.at(0, .018, .024, () => box(k, .1, .022, .03, { b: .004 })); k.at(0, -.006, .024, () => brick(k, .06, .014, .008, { m: 'glass' })); k.at(0, -.075, -.01, () => box(k, .03, .06, .04, { b: .006 })) }) }
    k.at(s > 0 ? .66 : .6, 1.0, 1.675, () => { box(k, .07, .045, .06, { b: .014 }); k.at(0, .003, .031, () => brick(k, .045, .018, .004, { m: 'glass' })) })
    const G = [[.36, 1.222], [.55, 1.19], [.69, 1.15], [.745, 1.11], [.768, 1.05], [.755, .985], [.715, .955], [.65, .945], [.36, .94]], gz = x => 1.742 - Math.max(0, x - .4) * .13, g = ([x, y]) => [x, y, gz(x)]
    pipe(k, G.map(g), .0085, 'main', 6); for (let i = 0; i < 4; i++) beam(k, g(G[i]), g(G[i + 1]), .008, .03, { up: [0, 0, 1], b: 0 }); for (const [y, x] of [[1.128, .72], [1.01, .762]]) pipe(k, [[.36, y, gz(.36) + .006], [x, y, gz(x) + .006]], .0055, 'main', 5); for (const [x, a, b] of [[.425, 1.212, .941], [.575, 1.184, .943]]) pipe(k, [[x, a, gz(x) - .005], [x, b, gz(x) - .005]], .0055, 'main', 5)
    // the fender: it dips to the lamps in front, rises over the wheel and falls to the running board; its outer edge is rolled down
    const F = [[1.768, .935, .6], [1.772, .962, .68], [1.755, .98, .765], [1.7, 1.003, .845], [1.6, 1.04, .91], [1.47, 1.08, .955], [1.33, 1.11, .978], [1.2, 1.122, .985], [1.07, 1.108, .985], [.94, 1.055, .985], [.83, .965, .985], [.745, .85, .985], [.685, .72, .985], [.64, .6, .985], [.618, .52, .985]], N = F.map((p, i) => { const a = F[Math.max(0, i - 1)], b = F[Math.min(F.length - 1, i + 1)]; return unit([0, a[0] - b[0], b[1] - a[1]]) })
    skin(k, F.map(([z, y, x], i) => { const q = N[i], X = Math.min(side(z) - .005, x - .1), p = (a, d) => [a, y + q[1] * d, z + q[2] * d]; return [p(X, 0), p(lerp(X, x, .5), .006), p(x - .07, 0), p(x - .022, -.01), p(x - .004, -.028), p(x, -.055), p(x - .012, -.055), p(x - .03, -.03), p(x - .08, -.018), p(X, -.018), p(X, 0)] }), { soft: true, hi: (i, j) => j === 4, by: [1, 0, 0] })
    panel(k, [[.9, .53, .61], [.62, .53, .61], [.62, .92, .8], [.9, .92, .8]], { out: [0, 0, 1] }); beam(k, [.43, .72, 1.55], [.72, .95, 1.6], .02, .04, { m: 'frame' })
    // the apron between fender and frame, dark
    panel(k, [[.45, 1.1, 1.5], [.45, .66, 1.5], [.45, .66, .7], [.52, 1.1, .7]], { out: [1, 0, 0], m: 'frame', th: .01 })
  })
  if (number) for (const s of [1, -1]) {
    // two lines: the digits on the upright edge of the hood, the letters above them where it turns flat
    const z = 1.13, w = side(z), y = crown(z)
    put(k, [s * (w - .002), y - .046, z], unit([s * .92, .34, .2]), () => signs(k, number, .064, { on: lid }))
    put(k, [s * (w - .053), y - .0045, z], unit([s * .27, .96, .09]), () => signs(k, 'U.S.A.', .047, { on: lid }), [-s * .976, .2, -.222])
  }
  // the grille: a frame of thin bar with round corners, eleven bars and one across, the dark core of the radiator behind it
  const x = .356, y0 = .79, y1 = 1.226, z = 1.735, c = .025; pipe(k, [[x - c, y1, z], [x, y1 - c, z], [x, y0 + c, z], [x - c, y0, z], [c - x, y0, z], [-x, y0 + c, z], [-x, y1 - c, z], [c - x, y1, z], [x - c, y1, z]], .011, 'main', 6)
  k.one(() => { for (let i = 1; i <= 11; i++) k.at((i / 12 - .5) * x * 2, (y0 + y1) / 2, z, () => brick(k, .0125, y1 - y0, .02)) }); k.at(0, 1.015, z - .012, () => brick(k, x * 2, .013, .016)); for (const s of [1, -1]) k.at(s * x, (y0 + y1) / 2, z - .035, () => brick(k, .012, y1 - y0, .07))
  panel(k, [[.35, 1.225, 1.6], [-.35, 1.225, 1.6], [-.35, .66, 1.6], [.35, .66, 1.6]], { out: [0, 0, 1], m: 'ink' }); k.at(0, .74, 1.66, () => box(k, .76, .1, .03, { m: 'frame', b: .006 }))
  if (!cowl) return lid
  // the cowl behind the hood: wider, its sides run down to the floor
  const C = (z, w, y, r = .1) => [[w, .55], [w, y - r], [w - r * .28, y - r * .28], [w - r, y - .006], [0, y + .012], [r - w, y - .006], [r * .28 - w, y - r * .28], [-w, y - r], [-w, .55]].map(([a, b]) => [a, b, z]); shell(k, [C(.722, .592, 1.42, .08), C(.7, .6, 1.424), C(.45, .635, 1.442)])
  k.mirror(s => { seam(k, [.597, .8, .7], [.597, 1.32, .7], [1, 0, .14], .008); k.at(.635, 1.25, .56, () => { for (const y of [.05, -.05]) k.at(0, y, 0, () => box(k, .03, .035, .06, { b: .006 })) })
    if (mirror && s > 0) { pipe(k, [[.655, 1.2, .57], [.67, 1.3, .57], [.84, 1.6, .5]], .012); put(k, [.86, 1.63, .49], [.1, 0, -1], () => { k.lathe([[0, -.026], [.045, -.018], [.066, 0], [.066, .01], [.06, .012]], { n: 18, soft: true }); k.at(0, .01, 0, () => k.lathe([[.06, 0], [0, .001]], { m: 'glass', n: 18 })) }) } })
  return lid
}
/** What the driver sees: the board with its dials and box, the wheel, levers, pedals, the floor with its hump, the wall to the engine. z: the face of the board. */
export function dodgeCab(k, { floor = -.25, y = .745 } = {}) {
  const z = .455, P = [[.63, .56], [.63, 1.35], [.6, 1.415], [.53, 1.438], [-.53, 1.438], [-.6, 1.415], [-.63, 1.35], [-.63, .56], [-.53, .56], [-.53, 1.13], [-.5, 1.17], [.5, 1.17], [.53, 1.13], [.53, .56]]
  panel(k, P.map(([x, h]) => [x, h, z]), { out: [0, 0, -1], th: .02, hi: [3] })
  const dial = (x, h, r) => k.at(x, h, z - .02, () => { k.lathe([[r * 1.15, -.006], [r * 1.05, -.01], [r, -.006]], { axis: 'z', m: 'metal', n: 14 }); k.lathe([[0, -.007], [r * 1.02, -.007]], { axis: 'z', m: 'ink', n: 14 }); k.at(0, 0, -.0085, () => brick(k, r * .12, r * 1.2, .002, { m: 'accent' }), [0, 0, .6]) }); for (const [x, h, r] of [[.16, 1.3, .027], [.085, 1.31, .027], [-.005, 1.32, .046], [-.095, 1.325, .027], [-.165, 1.33, .027]]) dial(x, h, r)
  k.one(() => { for (const [x, h] of [[.16, 1.215], [.09, 1.215], [.02, 1.22], [-.05, 1.22], [-.12, 1.225], [.42, 1.24]]) k.at(x, h, z - .035, () => k.lathe([[0, -.02], [.013, -.014], [.013, 0], [.006, .01], [.006, .02]], { axis: 'z', m: 'metal', n: 8 })) })
  k.at(-.38, 1.32, z - .024, () => { box(k, .24, .13, .012, { b: .004 }); k.at(0, .035, -.012, () => box(k, .08, .015, .015, { m: 'metal', b: .003 })) }); for (const [x, w] of [[.47, .1], [.345, .09]]) k.at(x, 1.34, z - .022, () => brick(k, w, .06, .003, { m: 'ink' }))
  panel(k, [[.5, 1.405, .68], [-.5, 1.405, .68], [-.575, 1.33, .686], [-.575, .95, .72], [.575, .95, .72], [.575, 1.33, .686]], { out: [0, 0, -1], m: 'frame' }); panel(k, [[.6, .95, .72], [-.6, .95, .72], [-.6, y, .5], [.6, y, .5]], { out: [0, 1, -1] })
  k.at(0, y - .02, (.5 + floor) / 2, () => box(k, 1.26, .04, .5 - floor, { b: .006 })); k.at(0, y + .05, .36, () => k.loft([{ y: -.06, p: rect(.52, .52, .08) }, { y: .06, p: rect(.36, .4, .06), hi: true }], { m: 'main' })); k.at(0, y + .125, .33, () => box(k, .24, .012, .22, { m: 'frame', b: .003 }))
  // the gear lever, the two levers of the transfer case and the hand brake; the pedals
  pipe(k, [[0, y + .13, .33], [.02, y + .3, .33], [-.05, y + .5, .22]], .011, 'main', 5); k.at(-.05, y + .515, .215, () => k.lathe([[0, -.022], [.02, -.01], [.02, .01], [0, .022]], { m: 'ink', n: 9 })); for (const x of [-.09, -.13]) { pipe(k, [[x, y + .12, .36], [x - .01, y + .37, .27]], .009, 'main', 5); k.at(x - .01, y + .38, .267, () => k.lathe([[0, -.016], [.015, 0], [0, .016]], { m: 'ink', n: 8 })) }
  for (const x of [.42, .28]) { pipe(k, [[x, y + .06, .6], [x, y + .12, .5]], .011, 'frame', 5); put(k, [x, y + .13, .49], [0, .5, -1], () => k.lathe([[0, -.01], [.04, -.01], [.04, .008], [0, .01]], { m: 'metal', n: 12 })) } put(k, [.16, y + .12, .545], [0, .5, -.8], () => box(k, .05, .014, .2, { m: 'metal', b: .004 }))
  k.at(.32, 1.44, .16, () => steeringWheel(k, .205, { tilt: .95, column: .62, m: 'main' }))
}
/** The windscreen on its foot: a frame of round tube, two panes in flat bar, wipers, knobs at its sides. down: folded on the hood. rails: the two tubes of a canvas top that is stowed away. */
export function dodgeScreen(k, { down = false, rails = true } = {}) {
  k.at(0, 1.452, .44, () => {
    const w = .64, h = .46; for (const s of [1, -1]) k.at(s * w, -.01, 0, () => k.lathe([[0, 0], [.0165, 0], [.0165, h + .022], [.01, h + .028], [0, h + .028]], { n: 9 })); k.at(-w, h, 0, () => k.lathe([[0, 0], [.0165, 0], [.0165, w * 2], [0, w * 2]], { axis: 'x', n: 9 })); k.at(0, .028, 0, () => box(k, w * 2, .055, .014, { b: .004 }))
    k.at(0, .072, .008, () => box(k, 1.2, .03, .018, { b: .004 })); k.at(0, h - .034, .008, () => box(k, 1.2, .03, .018, { b: .004 })); for (const x of [-.587, 0, .587]) k.at(x, h / 2 + .02, .008, () => box(k, .026, h - .1, .018, { b: .004 }))
    k.clear(() => { for (const s of [1, -1]) k.at(s * .293, h / 2 + .02, .008, () => brick(k, .56, h - .12, .006, { m: 'glass' })) }, { cells: 0, full: .28 })
    rivets(k, [-.56, h + .012, .008], [.56, h + .012, .008], 9, [0, .7, .7], .009); for (const s of [1, -1]) { k.at(s * .33 - .05, h - .035, -.035, () => box(k, .1, .06, .05, { b: .014 })); pipe(k, [[s * .33 - .05, h - .05, .024], [s * .33 - .2, h - .21, .024]], .005, 'ink', 4); k.at(s * (w + .012), h * .52, -.02, () => { box(k, .035, .035, .045, { b: .006 }); pipe(k, [[0, 0, -.03], [0, -.2, -.035], [0, -.22, -.02]], .006, 'main', 4) }) }
    // the two tubes of the canvas top that lie below it on the board
    if (rails) for (const [y, z] of [[.022, -.036], [-.014, -.05]]) k.at(-.6, y, z, () => k.lathe([[0, 0], [.014, 0], [.014, 1.2], [0, 1.2]], { axis: 'x', n: 8 }))
  }, [down ? PI / 2 : 0, 0, 0])
}
/** A running board from z0 back to z1: on the left it dips for the spare wheel. */
export function runningBoard(k, s, z0, z1, { dip = s > 0, y = .55, x = 1.0 } = {}) {
  const w = [[0, 0], [.1, .005], [.24, -.012], [.42, -.034], [.58, -.03], [.72, .0], [.85, .02], [1, .018]].map(([t, h]) => [lerp(z0, z1, t), y + (dip ? h : 0)]), a = s > 0 ? .6 : -x, b = s > 0 ? x : -.6
  bent(k, w, a, b, .018, { soft: true, hi: [] }); const e = s > 0 ? [b - .012, b] : [a, a + .012]; bent(k, w, ...e, .06, { soft: true, hi: [0, 1, 2, 3, 4, 5, 6] }); if (!dip) k.one(() => { for (let i = 0; i < 4; i++) k.at(s * (.7 + i * .075), y + .004, (z0 + z1) / 2, () => brick(k, .02, .008, Math.abs(z0 - z1) * .9)) }); for (const z of [lerp(z0, z1, .15), lerp(z0, z1, .85)]) beam(k, [s * .4, y - .0, z], [s * .92, y - .03, z], .04, .05, { m: 'frame' })
}

// ================================================================ the weapons carrier
const BED = { x: 1.05, in: .645, z0: -.245, z1: -2.33, low: .7, top: 1.17, floor: .83 }
/** The bed: two long boxes over the wheels that are benches too, pressed dishes for the hooks and lamps, the tailgate with its tools. text: what stands on the back panels. */
function bed(k, { text = [] } = {}) {
  const { x, in: q, z0, z1, low, top, floor } = BED, ids = {}
  const dish = (on, P, n, r, w = 0) => put(k, P, n, () => painted(k, on, () => { const o = (a, d = 0) => Array.from({ length: 20 }, (_, i) => { const t = i / 20 * PI * 2; return [Math.cos(t) * a + Math.sign(Math.round(Math.cos(t) * 9)) * w, Math.sin(t) * a - d * a] }); k.loft([{ y: .001, p: o(r) }, { y: .007, p: o(r * .97) }, { y: .003, p: o(r * .86) }], { m: 'main', top: false, low: false }); k.loft([{ y: .003, p: o(r * .87) }, { y: .0035, p: o(r * .74, .12) }], { m: 'frame', low: false, top: false }); k.loft([{ y: .0025, p: o(r * .76, .12) }, { y: .0036, p: o(r * .74, .12) }], { m: 'main', low: false }) }))
  k.mirror(s => {
    const arch = [[-.8, low], [-.9, .85], [-1.02, .97], [-1.17, 1.035], [-1.33, 1.055], [-1.5, 1.035], [-1.66, .965], [-1.78, .86], [-1.865, .745]]
    ids['side' + s] = panel(k, [[z0, top], [z0, low], ...arch, [z1, .75], [z1, top]].map(([z, y]) => [x, y, z]), { out: [1, 0, 0], th: .018, hi: [12] }).id
    bent(k, arch.map(([z, y]) => [z, y]), x - .035, x + .002, .012, { soft: true }); seam(k, [x - .008, top, -.83], [x - .008, .76, -.83], [1, 0, 0], .008); seam(k, [x - .008, top, -1.87], [x - .008, .75, -1.87], [1, 0, 0], .008)
    // the wheel's room inside, the lid of the box, the wall to the bed
    panel(k, [[q + .045, 1.1, -.75], [q + .045, .75, -.75], [q + .045, .75, -1.95], [q + .045, 1.1, -1.95]], { out: [1, 0, 0], m: 'frame' }); panel(k, [[q, 1.095, -.75], [x - .02, 1.095, -.75], [x - .02, 1.095, -1.95], [q, 1.095, -1.95]], { out: [0, -1, 0], m: 'frame' }); for (const [z, d] of [[-.79, -1], [-1.88, 1]]) panel(k, [[q, 1.09, z], [x - .02, 1.09, z], [x - .02, .74, z], [q, .74, z]], { out: [0, 0, d], m: 'frame' })
    panel(k, [[q, top, z0], [x, top, z0], [x, top, z1], [q, top, z1]], { out: [0, 1, 0], th: .014, hi: [1] }); panel(k, [[q, top, z0], [q, floor, z0], [q, floor, z1], [q, top, z1]], { out: [-1, 0, 0], th: .014 }); seam(k, [q - .001, 1.02, -.3], [q - .001, 1.02, -2.28], [-1, 0, 0], .01)
    // its front with two pressed ribs and the little lid on top; the back with a dish and its red glass
    panel(k, [[q, top, z0], [x, top, z0], [x, low, z0], [q, low, z0]], { out: [0, 0, 1], hi: [0] }); for (const a of [.76, .93]) k.at(a, .93, z0 + .004, () => box(k, .03, .34, .014, { b: .006 })); k.at((q + x) / 2, top + .014, z0 - .13, () => box(k, x - q - .03, .03, .22, { b: .012 }))
    ids['back' + s] = panel(k, [[q, top, z1], [x, top, z1], [x, .75, z1], [q, .75, z1]], { out: [0, 0, -1] }).id; dish(ids['back' + s], [.94, .985, z1], [0, 0, -1], .085); put(k, [.94, .985, z1 - .004], [0, 0, -1], () => k.lathe([[.045, 0], [.042, .014], [.034, .018], [0, .02]], { m: 'panel', n: 16, soft: true })); rivets(k, [.72, 1.12, z1], [.72, .84, z1], 4, [0, 0, -1], .008)
    // two dishes on the side with their hooks for the canvas, the red glass in the rear one; on the left the filler of the tank in its hollow
    dish(ids['side' + s], [x, .93, -.545], [1, 0, 0], .1); pipe(k, [[x + .002, .96, -.545], [x + .03, .955, -.545], [x + .03, .89, -.545]], .007, 'main', 5); dish(ids['side' + s], [x, .97, -2.1], [1, 0, 0], .1, .055); put(k, [x + .003, .975, -2.045], [1, 0, 0], () => k.lathe([[.045, 0], [.042, .014], [.034, .018], [0, .02]], { m: 'panel', n: 16, soft: true })); pipe(k, [[x + .002, .995, -2.17], [x + .03, .99, -2.17], [x + .03, .93, -2.17]], .007, 'main', 5)
    if (s > 0) put(k, [x + .001, 1.095, -1.77], [1, 0, 0], () => { k.lathe([[.088, 0], [.09, .006], [.08, .004], [0, .003]], { m: 'main', n: 20 }); k.lathe([[.08, .0035], [0, .0045]], { m: 'frame', n: 20 }); k.at(-.01, .004, .0, () => k.lathe([[.055, 0], [.055, .02], [.045, .028], [0, .03]], { m: 'main', n: 16, hi: [1] })) })
    // the plate that stands on the outer edge; the bench of three boards folded flat inside it, held by two rods
    panel(k, [[-.52, top], [-.56, top + .095], [z1, top + .095], [z1, top]].map(([z, y]) => [x - .004, y, z]), { out: [1, 0, 0], th: .012, hi: [1] }); rivets(k, [x - .004, top + .05, -.7], [x - .004, top + .05, z1 + .1], 5, [1, 0, 0], .009)
    for (const a of [.715, .825, .935]) k.at(a, top + .055, -1.42, () => box(k, .086, .022, 1.76, { b: .005 })); for (const z of [-.94, -1.82]) { pipe(k, [[.655, top + .03, z], [.655, top + .074, z], [.995, top + .074, z], [.995, top + .03, z]], .008, 'metal', 6) } k.one(() => { for (const z of [-.6, -1.42, -2.24]) k.at(.825, top + .022, z, () => brick(k, .28, .045, .03)) })
    // the chain of the tailgate in its canvas sleeve
    pipe(k, [[q + .02, 1.2, z1 - .005], [q - .0, 1.1, z1 - .05], [q - .015, .96, z1 - .065], [q - .03, .92, z1 - .05]], .016, 'trim', 6); k.at(q + .03, 1.19, z1 - .012, () => box(k, .05, .07, .03, { m: 'metal', b: .006 }))
    k.at(.72, .7, z1 + .03, () => { box(k, .07, .06, .05, { b: .01 }); k.at(0, 0, -.028, () => k.lathe([[0, -.02], [.028, -.02], [.03, 0]], { axis: 'z', m: s > 0 ? 'panel' : 'main', n: 12 })) })
  })
  // the floor with its ribs, the front wall, the tailgate
  k.at(0, floor - .015, (z0 + z1) / 2, () => box(k, q * 2, .03, z0 - z1, { b: .004 })); k.one(() => { for (let i = -4; i <= 4; i++) k.at(i * .13, floor + .005, (z0 + z1) / 2, () => brick(k, .035, .01, z0 - z1 - .08)) }); k.one(() => { for (const z of [-.5, -1.05, -1.6, -2.15]) k.at(0, .785, z, () => brick(k, 1.9, .06, .06, { m: 'frame' })) })
  panel(k, [[q, top + .02, z0], [-q, top + .02, z0], [-q, .76, z0], [q, .76, z0]], { out: [0, 0, 1] }); pipe(k, [[q, top + .02, z0 - .01], [-q, top + .02, z0 - .01]], .014)
  const gz = z1 - .01; panel(k, [[q - .02, 1.235, gz], [2e-2 - q, 1.235, gz], [2e-2 - q, .81, gz], [q - .02, .81, gz]], { out: [0, 0, -1], th: .02 }); for (const y of [1.235, .81]) k.at(.02 - q, y, gz - .012, () => k.lathe([[0, 0], [.018, 0], [.018, q * 2 - .04], [0, q * 2 - .04]], { axis: 'x', n: 8 }))
  for (const s of [1, -1]) k.at(s * (q - .06), 1.02, gz - .018, () => box(k, .03, .4, .036, { b: .006 })); for (const y of [1.17, .87]) k.at(0, y, gz - .015, () => box(k, q * 2 - .14, .024, .03, { b: .005 }))
  kit(k, [.02, 1.115, gz - .004], [0, 0, -1], () => tool(k, 'axe', .8), [1, 0, 0]); kit(k, [-.03, 1.03, gz - .004], [0, 0, -1], () => tool(k, 'shovel', .8), [-1, 0, 0]); k.at(-.36, .925, gz - .03, () => k.lathe([[0, 0], [.016, 0], [.014, .8], [0, .8]], { axis: 'x', m: 'trim', n: 8 })); k.at(-.4, .95, gz - .035, () => k.loft([{ y: -.13, p: rect(.09, .012) }, { y: -.03, p: rect(.05, .04, .01) }, { y: .03, p: rect(.05, .04, .01) }, { y: .15, p: rect(.03, .03) }], { m: 'frame' })); for (const a of [.18, -.2]) k.at(a, 1.02, gz - .05, () => box(k, .03, .28, .008, { m: 'trim', b: 0 }))
  if (text[0]) text[0].forEach((t, i) => put(k, [.79, 1.13 - i * .05, z1 - .001], [0, 0, -1], () => signs(k, t, .026, { on: ids.back1 }))); if (text[1]) text[1].forEach((t, i) => put(k, [-.79, 1.13 - i * .05, z1 - .001], [0, 0, -1], () => signs(k, t, .026, { on: ids['back-1'] })))
  return ids
}
/** The bows of the canvas top at the places Z: a flat leg in a pocket beside each bench, a round tube bent over between them, loose straps at the front one. Two of them stand over the bed without the canvas. up: how much higher each is. */
function bedBows(k, Z = [-1.32, -2.24], up = []) {
  const { top } = BED, x = 1.01, h = 2.05, r = .15, arc = Array.from({ length: 6 }, (_, i) => { const a = i / 5 * PI / 2; return [x - r + Math.cos(a) * r, h - r + Math.sin(a) * r] })
  Z.forEach((z, i) => k.at(0, up[i] ?? 0, 0, () => {
    pipe(k, [[x, h - r - .06], ...arc, [x - r - .05, h], [x - r - .1, h], [r - x + .1, h], [r - x + .05, h], ...[...arc].reverse().map(([a, b]) => [-a, b]), [-x, h - r - .06]].map(([a, b]) => [a, b, z]), .018, 'main', 8)
    for (const s of [1, -1]) { beam(k, [s * x, top, z], [s * x, h - r + .02, z], .038, .05, { b: .004 }); k.at(s * x, top + .012, z, () => box(k, .046, .024, .07, { b: .004 })); k.at(s * (x - r - .03), h, z, () => k.lathe([[0, -.035], [.023, -.035], [.023, .035], [0, .035]], { axis: 'x', n: 8 })); if (z > -2) bent(k, [[h - .1, .02], [h - .13, .014], [h - .32, .018], [h - .49, .004]].map(([b, o]) => [o + z - .05, b]), s * (x - .01) - .014, s * (x - .01) + .014, .005, { m: 'trim' }) }
    k.at(.12, h - .024, z, () => box(k, .07, .018, .03, { b: .003 }))
  }))
}
/** The seats of the open trucks: two low bucket seats of sheet metal with canvas cushions. */
function openSeats(k) {
  for (const s of [1, -1]) k.at(s * .315, 0, 0, () => {
    k.at(0, .84, .05, () => box(k, .5, .19, .42, { m: 'main', b: .01 })); k.at(0, .935, .06, () => k.loft([{ y: 0, p: rect(.52, .47, .06) }, { y: .06, p: rect(.53, .48, .08) }, { y: .11, p: rect(.48, .42, .1), hi: true }], { m: 'trim' }))
    k.at(0, 1.02, -.17, () => { put(k, [0, .19, .0], [0, 0, 1], () => k.loft([{ y: -.012, p: rect(.52, .4, .1) }, { y: .0, p: rect(.52, .4, .1) }], { m: 'main' })); put(k, [0, .19, .01], [0, 0, 1], () => k.loft([{ y: 0, p: rect(.49, .36, .09) }, { y: .035, p: rect(.48, .35, .09) }, { y: .055, p: rect(.42, .29, .09), hi: true }], { m: 'trim', low: false })) }, [-.14, 0, 0])
    k.at(s * .25, .99, -.12, () => k.lathe([[0, 0], [.06, 0], [.06, .012], [0, .012]].map(([a, b]) => [a, b]), { axis: 'x', n: 12 }))
  })
}
/** The truck pedestal mount M24A1: a beam across the front of the bed, a plate with two openings that carries it, a tall tube with the socket for the fork. Its foot at y = 0, h: how high its socket ends. */
export function mount24(k, h = 1.12) {
  const T = .3, P = (x, y) => [x, y, -.035]
  for (const s of [1, -1]) { panel(k, [P(s * .535, .0), P(s * .535, .07), P(s * .42, .07), P(s * .24, .3), P(s * .24, T + .06), P(s * .3, T + .06)], { out: [0, 0, -1], th: .012 }); panel(k, [P(s * .03, 0), P(s * .03, T + .06), P(s * .12, T + .06), P(s * .17, .07), P(s * .17, 0)], { out: [0, 0, -1], th: .012 }); panel(k, [P(s * .17, 0), P(s * .17, .07), P(s * .42, .07), P(s * .42, 0)], { out: [0, 0, -1], th: .012 }); panel(k, [P(s * .12, T + .06), P(s * .24, T + .06), P(s * .24, .3), P(s * .13, .3)], { out: [0, 0, -1], th: .012 }); beam(k, [s * .535, .06, -.05], [s * .3, T + .04, -.05], .012, .035, { up: [0, 0, 1], b: 0 })
    // the ends of the beam, bent forward and down to the walls
    beam(k, [s * .58, T + .075, .035], [s * .66, T + .06, .06], .014, .05, { b: 0 }); beam(k, [s * .5, T + .078, .038], [s * .6, T + .076, .038], .012, .05, { b: 0 }) }
  k.at(0, .035, -.05, () => box(k, 1.09, .07, .012, { b: 0 })); k.at(0, .006, -.0, () => box(k, 1.09, .012, .1, { b: 0 })); rivets(k, [-.5, .036, -.056], [.5, .036, -.056], 7, [0, 0, -1], .014, 'metal')
  k.at(0, T + .078, 0, () => { box(k, 1.2, .078, .012, { b: .002 }); }); k.at(0, T + .116, .014, () => box(k, 1.2, .012, .07, { b: .003 })); k.at(0, T + .078, .045, () => box(k, 1.2, .078, .012, { b: .003 }))
  k.lathe([[.037, 0], [.037, h - .1], [.03, h - .095], [.03, h - .045], [.04, h - .04], [.042, h - .005], [.036, h], [0, h]], { n: 14, hi: [1, 5] }); pipe(k, [[.03, h - .022, .0], [.075, h - .015, .0], [.09, h - .075, .0]], .008, 'metal', 5)
}
/** The fork of the .50 on such a mount, with its cradle, around a gun held at 0: it stands in a socket h below. */
export function fork50(k, h = .13) {
  k.lathe([[0, -h - .02], [.034, -h - .02], [.038, -h + .01], [.03, -h + .03], [0, -h + .03]], { m: 'main', n: 12 }); for (const s of [1, -1]) { beam(k, [s * .022, -h + .01, -.02], [s * .06, -.075, -.02], .014, .055, { b: .003 }); beam(k, [s * .06, -.08, -.02], [s * .06, .0, -.02], .014, .055, { b: .003 }); k.at(s * .069, -.05, -.02, () => k.rod(.014, .02, { axis: 'x', m: 'metal', n: 8 })) }
  k.at(0, -.105, -.16, () => box(k, .075, .016, .4, { b: .003 })); pipe(k, [[-.065, -.05, -.02], [-.095, -.07, -.05], [-.1, -.13, -.07]], .007, 'metal', 5)
}

// Dodge WC-51 of the 592nd Field Artillery, Ardennes, December 1944: barred grille between two lamps in cages, low open bed with dished sides under two bare bows, the spare wheel where the driver's door would be, and a .50 on the tall tube of the M24A1 mount behind the seats.
models['us-dodge-wc51-mg-50'] = {
  family: 'us-dodge-wc', real: true, paint: US,
  build(rig, u) {
    const S = .24, army = u.army ?? 'us', P = [0, 2.1, -.37]; dodgeWheels(rig, { at: S })
    rig.add('body', null, k => real(k, () => k.at(0, 0, S, () => {
      dodgeFrame(k, { signs: [['106-I', '592F'], ['C5']] }); dodgeBumper(k, { text: ['106-I592F', 'C5'] }); dodgeFront(k, { army }); dodgeCab(k); dodgeScreen(k); openSeats(k)
      for (const s of [1, -1]) { runningBoard(k, s, .6, -.27); panel(k, [[s * .63, .745, .45], [s * .63, .54, .45], [s * .63, .54, -.24], [s * .63, .745, -.24]], { out: [s, 0, 0] }) }
      const ids = bed(k, { text: [['MAX SPEED', '45 MPH'], ['CAUTION', 'LEFT', 'HAND', 'DRIVE']] }); for (const s of [1, -1]) kit(k, [s * 1.0515, .965, -.775], [s, 0, 0], () => painted(k, ids['side' + s], () => flatMark(k, army, .108 * M)))
      bedBows(k)
      // the spare wheel on its arm at the left, a can on the right running board
      put(k, [.93, 1.012, .215], [1, 0, 0], () => spareWheel(k, .455, .25, dodgeSpare)); beam(k, [.62, 1.0, .5], [.8, 1.012, .215], .03, .06); k.at(.72, 1.012, .215, () => box(k, .14, .1, .1, { b: .01 }))
      kit(k, [-.86, .565, -.1], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .98); k.at(-.86, .575, -.1, () => box(k, .37, .03, .2, { b: .004 })); k.at(-.86, .72, -.1, () => box(k, .36, .022, .19, { m: 'trim', b: .004 }))
      k.at(0, BED.floor + .01, P[2], () => mount24(k, 1.12))
      // rounds for the gun, blankets and a pack in the bed
      for (const [x, z, a] of [[.4, -.72, .05], [.17, -.7, -.06], [.36, -1.02, .1]]) k.at(x, BED.floor + .1, z, () => { box(k, .155, .19, .3, { b: .012 }); k.at(0, .1, 0, () => { box(k, .16, .02, .305, { b: .004 }); pipe(k, [[0, 0, -.05], [0, .035, -.04], [0, .035, .04], [0, 0, .05]], .006, 'metal', 4) }) }, [0, a, 0])
      kit(k, [-.02, BED.floor + .01, -1.95], [0, 1, 0], () => bedroll(k, 1.7, .16)); k.at(-.42, BED.floor + .01, -.75, () => pack(k, .34, .32, .24)); k.at(-.42, BED.floor + .01, -1.05, () => pack(k, .32, .28, .22))
    })))
    const tur = rig.node(null, [0, P[1] * M, (P[2] + S) * M]), g = rig.add('main', tur, k => real(k, () => { browning50(k); fork50(k) })); rig.main = { ...g, mouth: [[0, 0, 1.14 * M]] }
    return { tur }
  },
}

/** Canvas as rows of points across it, from its left hem over the top to its right hem: [z, half its width, height of its top, radius of its shoulders, height of its hem, how far the hem stands out, how much its middle sags]. */
const canvas = R => R.map(([z, X, h, r, hem, out = .02, sag = 0], i) => { const fold = [0, .007, -.004, .005, -.006][i % 5], half = [[X + out, hem], [X + out * .98 + fold, lerp(hem, h - r, .26)], [X + out * .5 - fold, lerp(hem, h - r, .66)], ...[0, 1, 2, 3].map(j => [X - r + Math.cos(j * PI / 6) * r, h - r + Math.sin(j * PI / 6) * r]), [X * .46, h - sag * .75]]; return [...half.map(([x, y]) => [x, y, z]), [0, h - sag, z], ...half.reverse().map(([x, y]) => [-x, y, z])] })
/** The canvas top of the weapons carrier, closed over its three bows, both ends open: the tarpaulin over the bed with its seams, its ropes on the hooks of the body, the curtain in front tied to the sides and the one behind rolled up under the last bow; the cover of the cab from the windscreen to the first bow, held by studs and four straps. */
export function dodgeTop(k) {
  const B = [-.4, -1.32, -2.24], UP = [.035, .012, 0], h = 2.08, lift = z => Math.max(0, lerp(.0, .035, (z - B[2]) / (B[0] - B[2]))), sag = z => { for (const [a, b] of [[B[0], B[1]], [B[1], B[2]]]) if (z < a && z > b) return Math.sin((a - z) / (a - b) * PI); return 0 }
  bedBows(k, B, UP); k.at(.12, h - .066, B[2], () => k.lathe([[0, 0], [.015, 0], [.015, B[0] - B[2]], [0, B[0] - B[2]]], { axis: 'z', n: 8 }))
  const row = z => { const q = sag(z); return [z, 1.036 - q * .008, h + lift(Math.min(z, B[0])) - q * .032, .15, 1.172, .036, q * .016] }, rows = [[-.262, 1.03, h + .015, .15, 1.176, .034], ...[-.33, -.4, -.54, -.7, -.86, -1.02, -1.18, -1.32, -1.46, -1.62, -1.84, -1.94, -2.1, -2.24, -2.31].map(row), [-2.355, 1.024, h - .012, .15, 1.178, .03], [-2.372, .99, h - .05, .15, 1.2, -.02], [-2.382, .955, h - .1, .15, 1.215, -.06]]
  const T = canvas(rows); shell(k, T, { m: 'trim', inner: 'frame', th: .008 }); for (const r of [T[5], T[11]]) for (let j = 0; j + 1 < r.length; j++) { const a = r[j], b = r[j + 1], n = unit([a[1] - b[1], b[0] - a[0], 0]); seam(k, a, b, n[1] + n[0] * a[0] < 0 ? n.map(x => -x) : n, .007, 'frame') }
  // the seams between its three lengths, the hem, the patches on its shoulders over the bows
  k.mirror(s => {
    for (const z of B.slice(1)) put(k, [1.03 - .15 + .112, h + lift(z) - .15 + .112, z], [1, 1, 0], () => box(k, .1, .008, .085, { m: 'trim', b: .002 }), [0, 0, 1])
    // the ropes: from the eyelets in the hem to the hooks in the two dishes, and round the front corner
    for (const [z, y, to] of [[-.5, .92, -.545], [-2.13, .955, -2.17]]) { pipe(k, [[1.076, 1.2, z + .02], [1.078, 1.1, z], [1.084, y, to + .006], [1.084, y - .012, to], [1.078, 1.1, to - .02], [1.076, 1.2, to - .035]], .0055, 'trim', 4); k.at(1.078, 1.1, (z + to) / 2, () => box(k, .014, .03, .04, { m: 'trim', b: .004 })) } pipe(k, [[1.02, 1.21, -.255], [.99, 1.13, -.228], [.965, 1.08, -.226]], .0055, 'trim', 4)
    // the curtain in front, tied back to the side; slats behind the backs on the benches
    panel(k, [[1.0, 1.99, -.43], [.3, 2.02, -.43], [.46, 1.86, -.44], [.62, 1.66, -.45], [.76, 1.38, -.46], [.84, 1.19, -.46], [1.0, 1.19, -.43]], { out: [0, 0, 1], m: 'trim', inner: 'frame', th: .01 }); for (const [x, y, v, w] of [[.84, 1.97, .86, 1.24], [.66, 1.97, .76, 1.46]]) seam(k, [x, y, -.431], [v, w, -.445], [0, 0, 1], .008)
    for (const y of [1.36, 1.49, 1.62]) k.at(.965, y, -1.34, () => box(k, .022, .095, 1.84, { b: .004 })); for (const z of [-.5, -1.25, -2.16]) k.at(.985, 1.45, z, () => box(k, .018, .5, .045, { b: .003 }))
    // the corner of the hem behind with its patch, its rope across the tailgate to the hook on the other side
    k.at(.9, 1.235, -2.386, () => box(k, .075, .075, .008, { m: 'trim', b: .002 })); pipe(k, [[.89, 1.225, -2.392], [s * .02, 1.06 + s * .006, -2.44 - s * .004], [-.56, .935, -2.425], [-.6, .93, -2.38]], .0055, 'trim', 4); k.at(.6, .93, -2.37, () => box(k, .05, .03, .04, { m: 'metal', b: .006 }))
  })
  // the curtain behind, rolled up, with its two straps
  k.at(-.9, 1.9, -2.3, () => k.lathe([[0, 0], [.045, .0], [.056, .05], [.052, .55], [.058, .9], [.052, 1.3], [.056, 1.75], [.045, 1.8], [0, 1.8]], { axis: 'x', m: 'trim', n: 12, soft: true })); for (const x of [.5, -.5]) k.at(x, 1.905, -2.3, () => { k.lathe([[.063, -.02], [.063, .02]], { axis: 'x', m: 'frame', n: 12 }); k.at(0, .0, -.066, () => box(k, .05, .03, .01, { m: 'metal', b: .003 })) })
  // the cover of the cab
  const C = [[.474, .668, 1.905, .03, 1.86, .004], [.462, .668, 1.944, .04, 1.85, .004], [.34, .715, 1.95, .06, 1.843, .006, .012], [.18, .785, 1.968, .08, 1.84, .008, .022], [.0, .86, 2.004, .1, 1.84, .01, .024], [-.18, .935, 2.052, .125, 1.838, .012, .018], [-.33, 1.0, 2.1, .145, 1.832, .014, .006], [-.41, 1.044, h + .046, .15, 1.826, .006], [-.5, 1.05, h + .038, .15, 1.82, .008]]
  shell(k, canvas(C), { m: 'trim', inner: 'frame', th: .008 }); k.one(() => { for (let i = 0; i < 9; i++) k.at((i / 8 - .5) * 1.24, 1.922, .474, () => k.lathe([[.011, 0], [.009, .008], [0, .01]], { axis: 'z', m: 'metal', n: 6 })) }); k.mirror(() => k.at(.674, 1.872, .44, () => k.lathe([[.011, 0], [.009, .008], [0, .01]], { axis: 'x', m: 'metal', n: 6 })))
  k.mirror(() => { for (const [P, n] of [[[1.064, 1.85, -.5], [1, 0, 0]], [[.62, h + .037, -.5], [0, 1, 0]]]) put(k, P, n, () => { box(k, n[0] ? .2 : .032, .009, n[0] ? .032 : .2, { m: 'frame', b: .002 }); k.at(0, .006, 0, () => box(k, .04, .008, .04, { m: 'metal', b: .002 })) }) })
}
// Dodge WC-51, vehicle 24 of Battery C, 391st Armored Field Artillery Battalion, 3rd Armored Division, 1944, as a survivor is painted: the same truck without a gun and with its canvas up: a cover from the windscreen to the first bow, a tall tarpaulin over three bows behind it, both sides of the cab open, the spare wheel where the driver's door would be.
models['us-dodge-wc51'] = {
  family: 'us-dodge-wc', real: true, paint: US,
  build(rig, u) {
    const S = .24, army = u.army ?? 'us'; dodgeWheels(rig, { at: S })
    const g = rig.add('body', null, k => real(k, () => k.at(0, 0, S, () => {
      dodgeFrame(k, { signs: [['3^', '391F'], ['C24']] }); dodgeBumper(k, { text: ['3^391F', 'C24'], at: [-.5, .52], h: .09 }); const lid = dodgeFront(k, { army, star: .21, starAt: 1.22 }); dodgeCab(k); dodgeScreen(k, { rails: false }); openSeats(k)
      // the number in one line on the shoulder of the hood
      for (const s of [1, -1]) put(k, [s * (side(1.1) - .002), crown(1.1) - .046, 1.1], unit([s * .92, .34, .2]), () => signs(k, 'USA 2114795', .06, { on: lid }))
      for (const s of [1, -1]) { runningBoard(k, s, .6, -.27); panel(k, [[s * .63, .745, .45], [s * .63, .54, .45], [s * .63, .54, -.24], [s * .63, .745, -.24]], { out: [s, 0, 0] }) }
      const ids = bed(k); for (const s of [1, -1]) kit(k, [s * 1.0515, .965, -.775], [s, 0, 0], () => painted(k, ids['side' + s], () => flatMark(k, army, .108 * M)))
      put(k, [.93, 1.012, .215], [1, 0, 0], () => spareWheel(k, .455, .25, dodgeSpare)); beam(k, [.62, 1.0, .5], [.8, 1.012, .215], .03, .06); k.at(.72, 1.012, .215, () => box(k, .14, .1, .1, { b: .01 }))
      kit(k, [-.86, .565, -.1], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .98); k.at(-.86, .575, -.1, () => box(k, .37, .03, .2, { b: .004 })); k.at(-.86, .72, -.1, () => box(k, .36, .022, .19, { m: 'trim', b: .004 }))
      dodgeTop(k)
    })))
    rig.main = { ...g, mouth: [[0, 1.5 * M, 2.4 * M]] }; return {}
  },
}

// ================================================================ the ambulance: cab and body in one, all of steel
/** Joins a plate and a hole in it to one row of corners for panel(). */
const turn = P => P.reduce((n, a, i) => { const b = P[(i + 1) % P.length], c = cross(a, b); return n.map((v, q) => v + c[q]) }, [0, 0, 0]), holed = (P, H) => { const h = dot(turn(P), turn(H)) > 0 ? [...H].reverse() : H; let I = [Infinity]; P.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(...sub(p, q)); if (d < I[0]) I = [d, i, j] })); return [...P.slice(0, I[1] + 1), ...h.slice(I[2]), ...h.slice(0, I[2] + 1), ...P.slice(I[1])] }
/** A rectangle with round corners, r wide, as a row of points [a, b] (a: along, b: up) from its corner values. */
const soft4 = (a0, a1, b0, b1, r, n = 3) => [[a1, b1, 0], [a1, b0, 1], [a0, b0, 2], [a0, b1, 3]].flatMap(([a, b, q]) => Array.from({ length: n + 1 }, (_, i) => { const t = (q + i / n) * PI / 2, sa = a === a1 ? 1 : -1, sb = b === b1 ? 1 : -1; return [a - sa * r + Math.sin(t) * r, b - sb * r + Math.cos(t) * r] }))
const VAN = { x: .91, z0: -.44, z1: -2.95, low: .68, cab: .8, rear: -1.825 }
// the roof: [z, half its width at the gutter, height of the gutter, height of its middle, how far its corners lie behind its middle]
const ROOF = [[-2.985, .86, 2.045, 2.06, 0], [-2.975, .9, 2.045, 2.115, 0], [-2.94, .92, 2.045, 2.16, 0], [-2.85, .925, 2.045, 2.195, 0], [-2.4, .925, 2.045, 2.215, 0], [-1.66, .925, 2.045, 2.23, 0], [-.95, .925, 2.045, 2.228, 0], [-.6, .925, 2.04, 2.218, 0], [-.42, .92, 2.03, 2.205, 0], [-.22, .9, 2.0, 2.18, .01], [-.04, .868, 1.965, 2.14, .02], [.1, .835, 1.92, 2.085, .04], [.21, .8, 1.865, 2.02, .06], [.3, .765, 1.81, 1.945, .08], [.355, .735, 1.765, 1.872, .09]]
const ACROSS = [[1, 0], [.998, .22], [.982, .46], [.945, .66], [.87, .81], [.74, .91], [.55, .965], [.3, .99], [0, 1]]
/** The point of the roof at x on its slice i (it may lie between two), lifted by d. */
const roofAt = (x, i, d = 0) => { const a = ROOF[Math.floor(i)], b = ROOF[Math.min(ROOF.length - 1, Math.floor(i) + 1)], S = a.map((v, q) => lerp(v, b[q], i % 1)), u = Math.abs(x) / S[1]; let h = 1; for (let j = 0; j + 1 < ACROSS.length; j++) { const [p, q] = [ACROSS[j], ACROSS[j + 1]]; if (u <= p[0] && u >= q[0]) { h = lerp(q[1], p[1], (u - q[0]) / (p[0] - q[0])); break } } return [x, lerp(S[2], S[3], h) + d, S[0] - S[4] * u * u] }
const slice = z => { let i = 0; while (i + 2 < ROOF.length && ROOF[i + 1][0] < z) i++; return i + (z - ROOF[i][0]) / (ROOF[i + 1][0] - ROOF[i][0]) }
/** A patch of paint on the roof between x0, x1 and z0, z1. */
function roofPaint(k, id, x0, x1, z0, z1, m, d = .006) {
  painted(k, id, () => { begin(k, m); const Z = [z0, ...ROOF.map(r => r[0]).filter(z => z > z0 + .01 && z < z1 - .01), z1], X = [x0, ...[-.68, -.51, -.28, 0, .28, .51, .68].filter(x => x > x0 + .01 && x < x1 - .01), x1]; for (let i = 0; i + 1 < Z.length; i++) for (let j = 0; j + 1 < X.length; j++) k.quad(roofAt(X[j], slice(Z[i]), d), roofAt(X[j], slice(Z[i + 1]), d), roofAt(X[j + 1], slice(Z[i + 1]), d), roofAt(X[j + 1], slice(Z[i]), d), [0, 1, 0]) })
}
/** A flat patch of paint from corners [x, y, z], on the piece id. */
const coat = (k, id, P, n, m) => painted(k, id, () => { begin(k, m); const Q = P.map(p => p.map((v, q) => v + n[q] * .004)), N = cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])); k.quad(...(dot(N, n) > 0 ? Q : [...Q].reverse()), n) })
/** The cab of the closed Dodges in front of z = VAN.z0: cowl, two doors with their windows and vent panes, the split screen with its wipers above. */
function closedCab(k) {
  const { cab: X, z0 } = VAN, lean = y => X - Math.max(0, y - 1.38) * .07, ids = {}
  // the cowl: from the width of the hood to that of the doors, its upper edge bowed under the screen
  const C = (z, w, y, b, r = .09) => [[w, .6], [w, y - r - .3], [w, y - r], [w - r * .1, y - r * .6], [w - r * .3, y - r * .28], [w - r, y - .008], [w * .5, y + .012], [0, y + .02]].map(([x, h]) => [x, h, z - b * (x / w) ** 2]), whole = P => [...P, ...P.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]
  shell(k, [C(.722, .592, 1.412, 0), C(.66, .606, 1.42, .01), C(.57, .67, 1.432, .03, .1), C(.52, .745, 1.44, .06, .09), C(.505, .79, 1.445, .075, .07)].map(whole), { inner: 'frame' }); const cowl = k.piece
  k.at(0, 1.455, .6, () => box(k, .3, .012, .09, { b: .003 }), [.12, 0, 0]) // the lid of the air intake
  k.mirror(s => {
    const out = [[.43, .62], [.43, 1.4], [.385, 1.56], [.325, 1.7], [.27, 1.775], [.17, 1.845], [.04, 1.9], [-.12, 1.945], [z0, 1.985], [z0, .62]], win = soft4(-.262, .3, 1.462, 1.765, .07, 4).map(([z, y]) => [z > 0 && y > 1.6 ? z - (y - 1.6) * .55 : z, y]), at = ([z, y]) => [lean(y), y, z]
    ids[s] = panel(k, holed(out.map(at), win.map(at)), { out: [1, 0, 0], th: .03, inner: 'frame' }).id
    // the frame of the window, its glass, the bar of the vent pane
    pipe(k, [...win, win[0]].map(([z, y]) => [lean(y) + .002, y, z]), .01, 'main', 5); k.clear(() => panel(k, win.map(([z, y]) => [lean(y) - .012, y, z]), { out: [1, 0, 0], th: .006, m: 'glass' }), { cells: 0, full: .3 }); beam(k, [lean(1.46) - .004, 1.462, .055], [lean(1.76) - .004, 1.765, .035], .014, .02, { b: 0 })
    // the seams of the door, the crease below its window, handle, hinges
    const door = [[-.385, .7], [-.385, 1.83], [-.33, 1.862], [-.12, 1.872], [.05, 1.835], [.19, 1.765], [.265, 1.66], [.345, 1.5], [.392, 1.38], [.4, .7], [-.385, .7]].map(at); for (let i = 0; i + 1 < door.length; i++) seam(k, door[i], door[i + 1], [1, 0, 0], .009)
    beam(k, [X + .001, 1.362, .5], [X + .001, 1.352, -.42], .012, .022, { b: .004 }); k.at(X, 1.2, -.31, () => { k.at(.012, 0, 0, () => k.lathe([[.018, -.012], [.018, .012], [0, .014]], { axis: 'x', m: 'metal', n: 10 })); pipe(k, [[.022, 0, 0], [.036, .004, .02], [.036, .012, .1]], .009, 'metal', 6) }); for (const y of [.86, 1.27]) k.at(X + .012, y, .415, () => box(k, .024, .06, .035, { b: .006 }))
    // the sill under it, the pillar in front beside the screen
    panel(k, [[X, .62, .5], [X, .62, z0], [.6, .62, z0], [.6, .62, .5]], { out: [0, -1, 0], m: 'frame' })
    // half of the screen: a sheet with its opening, a black seal, the pane
    const top = roofAt(0, ROOF.length - 1), edge = roofAt(.7, ROOF.length - 1), S = [[0, top[1] + .004, top[2] - .004], [.4, top[1] - .012, top[2] - .035], [.6, 1.845, .295], [.7, edge[1] + .012, edge[2] - .006], [.74, 1.775, .272], [.777, 1.71, .322], [.788, 1.56, .388], [.797, 1.44, .435], [.6, 1.452, .465], [.3, 1.462, .498], [0, 1.466, .51]], G = [[.022, 1.838, .372], [.36, 1.832, .345], [.555, 1.812, .312], [.625, 1.775, .306], [.655, 1.71, .32], [.69, 1.575, .378], [.682, 1.525, .402], [.64, 1.502, .42], [.3, 1.506, .475], [.022, 1.512, .498]]
    panel(k, holed(S, G), { out: [0, .3, 1], th: .02, inner: 'frame' }); pipe(k, [...G, G[0]].map(([x, y, z]) => [x, y, z + .004]), .009, 'ink', 5); k.clear(() => panel(k, G.map(([x, y, z]) => [x, y, z - .01]), { out: [0, .3, 1], th: .006, m: 'glass' }), { cells: 0, full: .3 })
    pipe(k, [[.26, 1.915, .335], [.25, 1.89, .385], [.1, 1.68, .455]], .006, 'ink', 4); k.at(.26, 1.915, .33, () => k.lathe([[0, -.01], [.014, -.008], [.012, .012], [0, .014]], { m: 'metal', n: 8 }))
    // the mirror on its arm
    k.at(X + .02, 1.36, .47, () => box(k, .05, .09, .05, { m: 'metal', b: .008 })); pipe(k, [[X + .04, 1.37, .47], [X + .18, 1.58, .4]], .01, 'main', 6); put(k, [X + .19, 1.6, .395], [.15, 0, -1], () => { k.lathe([[0, -.024], [.045, -.018], [.066, 0], [.066, .01], [.06, .012]], { n: 18, soft: true }); k.at(0, .01, 0, () => k.lathe([[.06, 0], [0, .001]], { m: 'glass', n: 18 })) })
  })
  beam(k, [0, 1.85, .378], [0, 1.5, .506], .03, .014, { up: [0, 0, 1], b: 0 })
  // the lamp that turns at the left pillar
  k.at(.79, 1.51, .5, () => { headlamp(k, .066, { rim: 'metal' }); pipe(k, [[0, -.06, -.02], [0, -.1, -.04], [-.03, -.11, -.08]], .012, 'metal', 5) })
  // inside: floor, board, wheel, two seats, the wall to the room behind
  k.at(0, .72, .0, () => box(k, 1.52, .04, .96, { m: 'frame', b: .004 })); panel(k, [[.76, 1.45, .42], [-.76, 1.45, .42], [-.76, 1.18, .36], [.76, 1.18, .36]], { out: [0, 0, -1] }); panel(k, [[.76, 1.18, .38], [-.76, 1.18, .38], [-.76, .74, .6], [.76, .74, .6]], { out: [0, 0, -1], m: 'frame' }); for (const x of [.42, .3]) k.at(x, 1.33, .385, () => k.lathe([[0, -.01], [.045, -.01]], { axis: 'z', m: 'ink', n: 14 }))
  k.at(.36, 1.4, .14, () => steeringWheel(k, .2, { tilt: .9, column: .55, m: 'frame' })); for (const s of [1, -1]) k.at(s * .37, .74, -.14, () => seat(k, { w: .48, l: .44, h: .22, back: .5, m: 'trim' })); panel(k, [[.78, 2.0, z0 - .01], [-.78, 2.0, z0 - .01], [-.78, .7, z0 - .01], [.78, .7, z0 - .01]], { out: [0, 0, 1], m: 'frame' })
  return { ...ids, cowl }
}
/** The box behind the cab and the one roof over both: belt moulding, arches with rolled fenders, two rear doors with arched windows, the folding step; on the left the hollow of the spare wheel and the filler, on the right the tools in theirs. */
function ambulanceBody(k) {
  const { x: X, z0, z1, low, cab, rear } = VAN, ids = {}, R = .06, rows = ROOF.map((_, i) => [...ACROSS.map(([u]) => roofAt(u * ROOF[i][1], i)), ...ACROSS.slice(0, -1).reverse().map(([u]) => roofAt(-u * ROOF[i][1], i))])
  ids.roof = shell(k, rows, { inner: 'frame' }); k.mirror(() => pipe(k, ROOF.slice(1).map((_, i) => { const p = roofAt(ROOF[i + 1][1], i + 1); return [p[0] + .003, p[1] + .004, p[2]] }), .011, 'main', 5)); k.at(-.88, 2.048, -2.982, () => k.lathe([[0, 0], [.011, 0], [.011, 1.76], [0, 1.76]], { axis: 'x', n: 6 }))
  k.at(0, 2.226, -1.22, () => k.loft([{ y: -.22, p: bow([0, 0], .175, -PI / 2, PI / 2, 8, .07) }, { y: .22, p: bow([0, 0], .175, -PI / 2, PI / 2, 8, .07) }].map(q => ({ ...q, p: q.p.map(([a, b]) => [b, a]) })), { m: 'panel' }), [0, 0, PI / 2])
  const arch = bow([rear, .64], .525, PI / 2 * 1.02, -PI / 2 * 1.02, 12, .5).map(([z, y]) => [z, Math.max(low, y)]) // from its front foot over the wheel
  for (const s of [1, -1]) {
    const top = 2.043, S = ([z, y]) => [s * X, y, z], f = z0 - R
    // the side; its hollows are open
    const left = [[f, top], ...bow([-.87, 1.01], .492, Math.asin((f + .87) / .492), -PI / 2 * 1.18, 10), ...arch, [z1 + .08, .7], [z1 + .08, top]], right = [[f, top], [f, low], ...arch, [z1 + .08, .7], [z1 + .08, top]]
    const hole = s > 0 ? soft4(-2.685, -2.5, .73, 1.23, .09, 4) : [[-1.51, 1.39], [-.5, 1.39], [-.5, 1.06], [-1.51, 1.06]]
    ids[s] = panel(k, holed((s > 0 ? left : right).map(S), hole.map(S)), { out: [s, 0, 0], th: .015, inner: 'frame' }).id
    // the round corner to the cab and the wall that closes it, the round corner behind
    const q = (cx, cz, r, a0, a1, y0, y1, n = 4) => shell(k, Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [y0, (y0 + y1) / 2, y1].map(y => [s * (cx + Math.cos(a) * r), y, cz + Math.sin(a) * r]) })), y0 = s > 0 ? 1.33 : low
    k.one(() => { for (let i = 0; i < 4; i++) for (const [cx, cz, r, a, b, h] of [[X - R, z0 - R, R, 0, PI / 2, y0], [X - .08, z1 + .08, .08, -PI / 2, 0, .7]]) { const A = lerp(a, b, i / 4), B = lerp(a, b, (i + 1) / 4), P = (t, y) => [s * (cx + Math.cos(t) * r), y, cz + Math.sin(t) * r], N = t => [s * Math.cos(t), 0, Math.sin(t)]; begin(k, 'main'); const Q = [P(A, h), P(B, h), P(B, 2.043), P(A, 2.043)], n = [N(A), N(B), N(B), N(A)]; if (s > 0) k.quad(...Q.reverse(), n.reverse()); else k.quad(...Q, n) } })
    panel(k, [[s * (X - R), top, z0], [s * (cab - .06), top, z0], [s * (cab - .06), low, z0], [s * (X - R), s > 0 ? low : low, z0]].map(p => (s > 0 && p[1] === low && Math.abs(p[0]) > cab ? [s * (cab + .0), low, z0] : p)), { out: [0, 0, 1], inner: 'frame' })
    // the moulding along the side, white and red where the cross is
    const W = [-1.36, -2.38], c = [-1.72, -2.03]; let a = s > 0 ? W[0] : f
    for (const [b, m] of [[W[0], 'main'], [c[0], 'accent'], [c[1], 'panel'], [W[1], 'accent'], [z1 + .07, 'main']]) { if (b < a) painted(k, m === 'main' ? undefined : ids[s], () => k.at(s * X, 1.365, (a + b) / 2, () => k.loft([{ y: 0, p: rect(.058, a - b, 0) }, { y: .008, p: rect(.054, a - b, 0) }, { y: .016, p: rect(.034, a - b, 0), hi: m === 'main' }], { m, low: false }), [0, 0, -s * PI / 2])); a = b }
    // the great red cross on its white square
    const p = (z, y) => [s * X, y, z], n = [s, 0, 0], pc = (za, zb, ya, yb, m, d = 0) => coat(k, ids[s], [p(za, ya), p(zb, ya), p(zb, yb), p(za, yb)].map(v => [v[0] + s * d, v[1], v[2]]), n, m), yt = 2.028, up = z => { const t = (z - rear) / .525; return Math.abs(t) < 1 ? .64 + .5 * Math.sqrt(1 - t * t) + .055 : low }
    const under = s < 0 ? 1.06 : 1.05; pc(W[0], W[1], 1.39, yt, 'accent'); for (const [za, zb] of [[W[0], -1.45], [-1.45, -1.58], [-1.58, c[0]], [c[0], -1.88], [-1.88, c[1]], [c[1], -2.16], [-2.16, -2.27], [-2.27, W[1]]]) { const ya = Math.max(under, up(za) - .03), yb = Math.max(under, up(zb) - .03), z = s < 0 && za > -1.505 ? null : [p(za, ya), p(zb, yb), p(zb, 1.34), p(za, 1.34)]; if (z) coat(k, ids[s], z, n, za <= c[0] && zb >= c[1] ? 'panel' : 'accent') }
    pc(c[0], c[1], 1.39, yt - .045, 'panel', .002); pc(W[0] - .05, W[1] + .05, 1.4, 1.69, 'panel', .002)
    // the plate of the medical service: a staff with two wings and its snake
    pc(-.585, -.765, 1.62, 1.85, 'accent'); put(k, [s * (X + .006), 1.735, -.675], [s, 0, 0], () => painted(k, ids[s], () => { const b = (x, z, w, l, a = 0) => k.at(x, .002, z, () => brick(k, w, .002, l, { m: 'panel' }), [0, a, 0]); b(0, 0, .01, .18); for (const i of [1, -1]) { b(i * .03, .062, .056, .02, i * -.35); b(i * .034, .044, .036, .014, i * -.2); b(i * .066, .062, .012, .034, i * .5) } for (let i = 0; i < 4; i++) b(0, .025 - i * .026, .045 - i * .007, .009, i % 2 ? .5 : -.5) }))
    put(k, [s * X, 1.583, -.675], [s, 0, 0], () => signs(k, 'UNITED STATES', .03, { on: ids[s] })); put(k, [s * X, 1.543, -.675], [s, 0, 0], () => signs(k, 'ARMY', .03, { on: ids[s] }))
    // the fender: a rolled band around the arch
    const A = bow([rear, .64], 1, PI / 2 * 1.02, -PI / 2 * 1.02, 14), F = A.map(([z, y]) => { const u = [z - rear, y - .64], at = (o, d) => [s * (X + o), .64 + u[1] * (.5 + d), rear + u[0] * (.525 + d)]; return [at(-.01, .055), at(.03, .056), at(.062, .046), at(.076, .026), at(.076, -.004), at(.062, -.006), at(.03, .03), at(-.01, .034), at(-.01, .055)] }); skin(k, F, { soft: true, hi: (i, j) => j === 2, by: [s, 0, 0] })
    // the wheel's dark room
    panel(k, [[s * .62, 1.14, rear + .53], [s * .62, .7, rear + .53], [s * .62, .7, rear - .53], [s * .62, 1.14, rear - .53]], { out: [s, 0, 0], m: 'frame' }); shell(k, [.62, X - .01].map(x => bow([rear, .64], .515, PI / 2, -PI / 2, 8, .49).map(([z, y]) => [s * x, y, z])), { m: 'frame' })
    // the red glass behind, on the side and on the door
    for (const [at, n] of [[[s * X, .9, -2.82], [s, 0, 0]], [[s * .7, .86, z1], [0, 0, -1]]]) put(k, at, n, () => { k.lathe([[.05, 0], [.052, .012], [.043, .016]], { n: 16, hi: [1] }); k.lathe([[.043, .012], [.03, .019], [0, .022]], { m: 'panel', n: 16, soft: true }) })
    k.at(s * .66, .575, z1 + .1, () => { beam(k, [0, .1, .02], [0, .02, .0], .03, .03, { m: 'frame' }); k.lathe([[0, -.06], [.034, -.06], [.038, -.04], [.036, .02], [0, .03]], { axis: 'z', n: 14 }); k.lathe([[0, -.064], [.03, -.062]], { axis: 'z', m: 'panel', n: 14 }) })
  }
  // the back: a frame and two doors with windows under one arch, each with its half of the cross
  const back = panel(k, [[X - .08, 2.043, z1], [.08 - X, 2.043, z1], [.08 - X, .7, z1], [X - .08, .7, z1]], { out: [0, 0, -1], inner: 'frame' }).id, D = z1 - .012
  k.mirror(s => {
    const win = [[.075, 1.9], [.09, 1.93], [.13, 1.935], [.23, 1.905], [.34, 1.83], [.42, 1.73], [.468, 1.62], [.475, 1.54], [.46, 1.51], [.43, 1.498], [.115, 1.498], [.085, 1.508], [.075, 1.54]], q = P => P.map(([x, y]) => [x, y, D])
    const door = panel(k, q([[.006, 2.02], [.8, 2.02], [.8, .735], [.006, .735]]), { out: [0, 0, -1], th: .014, hi: [] }).id
    const c = (x0, x1, y0, y1, m, d) => coat(k, door, [[x0, y0, D - d], [x1, y0, D - d], [x1, y1, D - d], [x0, y1, D - d]], [0, 0, -1], m); c(.007, .625, .76, 2.0, 'accent', 0); c(.007, .19, .79, 1.965, 'panel', .002); c(.19, .585, 1.2, 1.58, 'panel', .002)
    panel(k, win.map(([x, y]) => [x, y, D - .008]), { out: [0, 0, -1], th: .004, m: 'glass' }); pipe(k, [...win, win[0]].map(([x, y]) => [x, y, D - .01]), .012, 'ink', 5)
    k.at(.812, 1.38, D - .004, () => k.lathe([[0, -.64], [.011, -.64], [.011, .64], [0, .64]], { n: 7 })); k.at(s > 0 ? .1 : .13, 1.36, D - .012, () => { box(k, .035, .07, .014, { m: 'panel', b: .003 }); pipe(k, [[0, 0, 0], [0, 0, -.035], [.1, .005, -.038]], .008, 'panel', 5) })
    // the bumper under them hides the frame; the arms of the step
    k.at(.24, .95, D - .03, () => box(k, .05, .38, .014, { b: .003 })); k.at(.39, .775, D - .025, () => box(k, .1, .05, .05, { b: .01 }))
  })
  seam(k, [0, 2.02, D], [0, .735, D], [0, 0, -1], .01); for (const [a, b, m] of [[-.42, -.19, 'accent'], [-.19, .19, 'panel'], [.19, .42, 'accent']]) k.at((a + b) / 2, .965, D - .045, () => box(k, b - a, .24, .016, { m, b: 0 })); k.at(-.45, .775, D - .035, () => k.lathe([[0, 0], [.012, 0], [.012, .9], [0, .9]], { axis: 'x', n: 7 }))
  // left: the hollow of the spare wheel, its wheel, the pipe of the tank in its own
  panel(k, [[.62, 1.55, z0 + .0], [.62, .66, z0 + .0], [.62, .66, -1.36], [.62, 1.55, -1.36]], { out: [1, 0, 0], m: 'frame' }); shell(k, [.62, X - .004].map(x => bow([-.87, 1.01], .49, Math.asin((z0 + .87) / .49), -PI / 2, 9).map(([z, y]) => [x, y, z])), { m: 'main', inner: 'frame' }); put(k, [.815, 1.01, -.87], [1, 0, 0], () => spareWheel(k, .455, .25, dodgeSpare)); k.at(.7, 1.01, -.87, () => box(k, .12, .14, .14, { m: 'frame', b: .01 }))
  panel(k, [[X - .1, 1.24, -2.48], [X - .1, .72, -2.48], [X - .1, .72, -2.71], [X - .1, 1.24, -2.71]], { out: [1, 0, 0], m: 'main' }); for (const z of [-2.5, -2.685]) panel(k, [[X - .1, 1.2, z], [X, 1.2, z], [X, .73, z], [X - .1, .73, z]], { out: [0, 0, z > -2.6 ? -1 : 1], th: .004 }); put(k, [X - .1, .77, -2.6], [.62, .8, .0], () => { k.lathe([[0, 0], [.034, 0], [.034, .1], [.046, .1], [.048, .15], [.04, .16], [0, .162]], { n: 16, hi: [4] }) }, [0, 0, 1])
  // right: its size and weight in four lines below the tools; behind, the number on the edge of the roof
  for (const [i, row] of [[['LTH', 0], ["16'", .11], ['2"', .189]], [['WTH', 0], ["6'", .118], ['5"', .189]], [['HT', 0], ["7'", .118], ['6"', .189]], [['WGT', 0], ['5920LB', .108]]].entries()) for (const [t, z] of row) put(k, [-X, .92 - i * .036, z - .998 + t.length * .0098], [-1, 0, 0], () => signs(k, t, .027, { on: ids[-1] }))
  put(k, [0, 2.1315, -2.968], [0, .53, -.85], () => k.at(0, 0, 0, () => signs(k, 'U.S.A. 731664', .085, { on: ids.roof }), [0, 0, 0], [.83, 1, 1]), [0, 1, 0])
  // right: the tools in theirs
  panel(k, [[-X + .09, 1.4, -.49], [-X + .09, 1.05, -.49], [-X + .09, 1.05, -1.52], [-X + .09, 1.4, -1.52]], { out: [-1, 0, 0], m: 'frame' }); for (const y of [1.39, 1.06]) panel(k, [[-X + .1, y, -.49], [-X, y, -.49], [-X, y, -1.52], [-X + .1, y, -1.52]], { out: [0, y > 1.2 ? -1 : 1, 0], th: .004 }); for (const z of [-.5, -1.51]) panel(k, [[-X + .1, 1.4, z], [-X, 1.4, z], [-X, 1.05, z], [-X + .1, 1.05, z]], { out: [0, 0, z > -1 ? -1 : 1], th: .004 })
  kit(k, [-X + .075, 1.315, -1.03], [-1, 0, 0], () => tool(k, 'axe', .92), [0, 0, -1]); kit(k, [-X + .07, 1.21, -.98], [-1, 0, 0], () => tool(k, 'shovel', .82), [0, 0, 1]); k.at(-X + .01, 1.095, -1.46, () => k.rod(.017, .92, { axis: 'z', m: 'trim', n: 8 })); for (const z of [-.86, -1.16]) k.at(-X - .004, 1.22, z, () => box(k, .008, .3, .03, { m: 'trim', b: 0 }))
  // the roof: a cross for the air, and what the driver in front reads
  roofPaint(k, ids.roof, -.75, .75, -2.45, -.87, 'accent'); roofPaint(k, ids.roof, -.225, .225, -2.38, -.94, 'panel', .009); roofPaint(k, ids.roof, -.68, .68, -1.885, -1.435, 'panel', .009)
  const sg = roofAt(0, slice(.17), .008), sn = [0, .87, .5]; put(k, sg, sn, () => signs(k, 'AMBULANCE', .066, { on: ids.roof }), [0, 1, 0]); for (const s of [1, -1]) { const p = roofAt(s * .31, slice(.17), .012); put(k, p, [s * .1, .87, .5], () => painted(k, ids.roof, () => { brick(k, .085, .003, .07, { m: 'accent' }); k.at(0, .002, 0, () => { brick(k, .06, .003, .018, { m: 'panel' }); brick(k, .02, .003, .055, { m: 'panel' }) }) }), [0, 1, 0]) }
  // the floor, dark
  k.at(0, .72, (z0 + z1) / 2, () => box(k, 1.2, .05, z0 - z1 - .06, { m: 'frame', b: .004 }))
  return ids
}

// Dodge WC-54 of B Company, 48th Armored Medical Battalion, 2nd Armored Division: the front of the weapons carrier before a tall rounded steel body in one piece with its cab, the spare wheel let into the left side, great red crosses on white all round.
models['us-dodge-wc54-ambulance'] = {
  family: 'us-dodge-wc', real: true, paint: US,
  build(rig, u) {
    const S = .56, army = u.army ?? 'us'; dodgeWheels(rig, { rear: VAN.rear, at: S })
    const g = rig.add('body', null, k => real(k, () => k.at(0, 0, S, () => {
      dodgeFrame(k, { rear: VAN.rear, end: -2.9, signs: [['2^', '48AM-B'], ['COL', '7']] }); dodgeBumper(k, { text: ['2^48AM-B', 'COL-7'] }); dodgeFront(k, { number: '731664', army, cowl: false, circle: true, star: .27 })
      const doors = closedCab(k); ambulanceBody(k)
      for (const s of [1, -1]) {
        runningBoard(k, s, .6, -.5, { dip: false, x: .985 }); kit(k, [s * (VAN.cab + .001), 1.0, .03], [s, 0, 0], () => painted(k, doors[s], () => flatMark(k, army, .22 * M)))
        // a can leans on each front fender in its bracket
        k.at(s * .86, .8, .52, () => { kit(k, [0, 0, 0], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .98); k.at(0, .01, 0, () => box(k, .37, .03, .2, { b: .004 })); k.at(0, .2, 0, () => box(k, .36, .02, .19, { m: 'trim', b: .003 })) }, [.62, 0, 0])
      }
    })))
    // it carries no gun: a shot would leave over the hood
    rig.main = { ...g, mouth: [[0, 1.5 * M, 2.4 * M]] }
    return {}
  },
}
