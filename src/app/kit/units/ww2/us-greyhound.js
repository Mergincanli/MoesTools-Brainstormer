// The Ford six-wheeled armoured cars: the M8 Greyhound with its open 37 mm turret, and what shares its hull (the M20).
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import { aerial, bedroll, begin, jerrycan, lampGuard, prism, tool, wrapMark } from './armour.js'
import { M, axle, beam, bent, box, brick, browning50, headlamp, kit, leafSpring, pack, painted, panel, pipe, put, real, roll, seam, seat, steeringWheel, stencil, towHook } from './rolling.js'
import { howitzerWheel } from './us-gun-105mm-m2a1.js'
import { code } from './us-jeep.js'

export const models = {}
const PI = Math.PI
export const US = { main: '#62603b', frame: '#3a3a30', trim: '#9c8c5e', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const flip = ([x, y, z]) => [-x, y, z]
/** White signs on bumpers and noses, like code() of us-jeep.js, with all the other letters, the full stop and the marks for feet and inches. It is read with +Z up. h: how high. on: the id of the plate below. */
export function signs(k, text, h, { on } = {}) {
  const S = { B: '00-04-14-23-12-02 12-21-10-00', D: '00-04-14-23-21-10-00', E: '24-04-00-20 02-12', G: '24-04-00-20-22-12', I: '10-14', L: '04-00-20', M: '00-04-12-24-20', O: '00-20-24-04-00', P: '00-04-24-22-02', Q: '00-20-24-04-00 11-20', R: '00-04-24-22-02 12-20', T: '04-24 14-10', V: '04-10-24', X: '00-24 04-20', J: '01-00-20-24', K: '00-04 02-12-24 12-20', Y: '04-12-24 12-10', Z: '04-24-00-20', '.': '10-11', "'": '14-13', '"': '04-03 14-13' }, u = h / 4, step = 2.8 * u, all = [...text]
  all.forEach((c, i) => k.at((all.length / 2 - i - .5) * step, 0, 0, () => {
    if (!S[c]) return c === ' ' ? 0 : code(k, c, h, { on })
    painted(k, on, () => k.one(() => { for (const line of S[c].split(' ')) { const P = line.split('-').map(q => [(.64 - q[0]) * u, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, .003, (a[1] + b[1]) / 2, () => brick(k, h * .16, .003, d + h * .14, { m: 'accent', low: false }), [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0]) } } }))
  }))
}

// ================================================================ for open turrets: everything in metres
/** The plan of a turret that is round behind and runs forward to a flat front: corners [x, z] all round. R: its round part, zf: where the front stands, w: half its width, from: the angle where the cheeks leave the circle. */
export function eggPlan(R, zf, w, { from = .9, n = 9, zb = 0 } = {}) { const half = [[w, zf], ...Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, PI, i / n); return [Math.sin(a) * R, Math.cos(a) * R + zb] })]; half[half.length - 1][0] = 0; return [...half, ...half.slice(0, -1).reverse().map(([x, z]) => [-x, z])] }
/** The inside of an open turret or a well: walls that look inwards, from the plan P at height y0 to Q at y1, and a floor at y0. */
export function well(k, P, y0, Q, y1, { m = 'main', floor = 'frame', soft = true } = {}) {
  const n = P.length, N = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], d = [b[1] - a[1], a[0] - b[0]], s = d[0] * p[0] + d[1] * p[1] > 0 ? -1 : 1; return [d[0] * s, 0, d[1] * s] })
  k.one(() => {
    begin(k, m); for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [P[i][0], y0, P[i][1]], B = [P[j][0], y0, P[j][1]], C = [Q[j][0], y1, Q[j][1]], D = [Q[i][0], y1, Q[i][1]], w = [N[i][0] + N[j][0], 0, N[i][2] + N[j][2]], S = soft ? [N[i], N[j], N[j], N[i]] : [w, w, w, w], u = (C[0] - A[0]) * 0 + ((B[2] - A[2]) * 1) * w[0] - (B[0] - A[0]) * w[2]; if (u < 0) k.quad(A, B, C, D, S); else k.quad(B, A, D, C, [S[1], S[0], S[3], S[2]]) }
    if (floor) k.loft([{ y: y0 - .02, p: P }, { y: y0, p: P }], { m: floor, low: false })
  })
}
/** The upper edge of such a wall: a flat strip between two plans with as many corners. */
export function rimStrip(k, P, Q, y, m = 'main') { k.one(() => { begin(k, m); const n = P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [P[i][0], y, P[i][1]], B = [P[j][0], y, P[j][1]], C = [Q[j][0], y, Q[j][1]], D = [Q[i][0], y, Q[i][1]], s = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]); if (s > 0) k.quad(A, B, C, D, [0, 1, 0], undefined, 1); else k.quad(D, C, B, A, [0, 1, 0], undefined, 1) } }) }

// ================================================================ the hull of the M8 and the M20
/** Its corners, left side. N, B, C: the lower edge of the front fender; S0, S1: the shoulder above it. */
export const GREY = { N: [.93, 1.03, 2.5], B: [1.25, 1.02, 2.15], C: [1.27, .95, .98], S0: [1.0, 1.385, 1.8], S1: [1.09, 1.4, 1.0], end: -2.46 }
/** The height of its deck at z. */
export const deckAt = z => (z > .95 ? lerp(1.47, 1.385, (z - .95) / .85) : lerp(1.47, 1.25, (.95 - z) / 3.45))
/**
 * The hull: folded nose, winged front fenders, the deep waist with its rack of mines, skirts over the four rear wheels, louvres at the back. skirts: false leaves the rear wheels bare. army: whose marks. number: on the shoulder.
 * open: the driver's flaps stand open. codes: what is painted on the nose, right and left, and on the back. It gives the ids of the plates for marks.
 * pit: { x, z0, z1 } leaves the deck and the tub open between z0 (front) and z1 (back), x to each side: the fighting room of the M20. tail: the front fender ends in a low point behind the wheel. rings: two rings of rope lie on the right of the slope. Three codes: the third is the first as it stands on the slope.
 */
export function greyhoundHull(k, { army = 'us', skirts = true, open = true, number = 'USA 6032597-S', codes = ['3A-6C', 'C-24'], pit, tail = false, rings = true } = {}) {
  const { N, B, C, S0, S1, end } = GREY, us = army !== 'su', ys = z => deckAt(z) - .065, T = [1.1, ys(-.06), -.06], ids = {}
  // the glacis from the nose to the driver's front plate, the nose below it, the deck
  ids.glacis = panel(k, [N, S0, flip(S0), flip(N)], { out: [0, 1, 1], hi: [3] }).id
  ids.nose = panel(k, [N, [.66, .5, 2.2], [-.66, .5, 2.2], flip(N)], { out: [0, 0, 1], hi: [3] }).id
  for (const [z0, z1] of pit ? [[1.0, pit.z0], [pit.z1, end]] : [[1.0, end]]) panel(k, [[.86, deckAt(z0), z0], [.86, deckAt(z1), z1], [-.86, deckAt(z1), z1], [-.86, deckAt(z0), z0]], { out: [0, 1, 0] })
  if (pit) k.mirror(() => panel(k, [[.86, deckAt(pit.z0), pit.z0], [.86, deckAt(pit.z1), pit.z1], [pit.x, deckAt(pit.z1), pit.z1], [pit.x, deckAt(pit.z0), pit.z0]], { out: [0, 1, 0] }))
  k.mirror(s => {
    panel(k, [[.72, 1.385, 1.8], S0, S1, [.72, deckAt(1), 1.0]], { out: [0, 1, 0] })
    // the winged fender: three folds that end in a point behind the wheel
    panel(k, [N, B, S0], { out: [.5, .6, 1], hi: [0] }); 
    if (tail) { const A = [1.272, 1.0, 1.52], E = [1.22, .78, .955]; ids['fender' + s] = panel(k, [B, A, S1, S0], { out: [1, .3, 0], hi: [0, 2] }).id; panel(k, [A, E, S1], { out: [1, .3, 0], hi: [0] }); panel(k, [S1, E, [.99, .72, .93], [1.0, 1.2, .95]], { out: [0, 0, -1] }) } else { ids['fender' + s] = panel(k, [B, C, S1, S0], { out: [1, .3, 0], hi: [0, 2] }).id; panel(k, [S1, C, [.99, .7, .93], [1.0, 1.2, .95]], { out: [0, 0, -1] }) }
    // the shoulder and the band with the number, the deep waist below it
    panel(k, [[.86, deckAt(1), 1.0], S1, T, [1.13, deckAt(end) - .11, end], [.86, deckAt(end), end]], { out: [0, 1, 0], hi: [1] })
    const band = panel(k, [S1, T, [1.16, 1.15, .02], [1.17, 1.19, .98]], { out: [1, 0, 0] }); ids['band' + s] = band.id
    const waist = panel(k, [[1.17, 1.19, .98], [1.16, 1.15, .02], [.94, .55, .14], [.95, .55, .9]], { out: [1, -.3, 0] }); ids['waist' + s] = waist.id
    panel(k, [[1.17, 1.19, .97], [.95, .55, .9], [.5, .55, .9], [.5, 1.19, .97]], { out: [0, 0, 1], m: 'frame' }); panel(k, [[1.16, 1.15, .02], [.94, .55, .14], [.5, .55, .14], [.5, 1.15, .02]], { out: [0, 0, -1], m: 'frame' }); panel(k, [[.94, .55, .14], [.95, .55, .9], [.5, .55, .9], [.5, .55, .14]], { out: [0, -1, 0], m: 'frame' })
    // the rack: two shelves with mines between them
    k.at(1.1, .73, .52, () => { box(k, .2, .025, .68, { b: .004 }); k.at(0, .2, 0, () => box(k, .16, .02, .68, { b: .004 })); k.at(.1, .035, 0, () => box(k, .015, .07, .68, { b: .004 })); k.at(.08, .21, 0, () => box(k, .012, .06, .68, { b: .004 })); for (const z of [-.33, .33]) beam(k, [.09, 0, z], [.075, .24, z], .02, .03); for (const z of [-.22, 0, .22]) k.at(-.0, .014, z, () => k.lathe([[.0, 0], [.095, 0], [.1, .02], [.1, .09], [.07, .115], [.035, .12], [.035, .14], [0, .14]], { m: 'trim', n: 14, hi: [2] })) })
    if (skirts) {
      const z0 = -.12, bot = z => lerp(.76, .64, (z0 - z) / (z0 - end)), low = z => [1.27, bot(z), z], top = z => (z > -.2 ? [1.105, ys(z), z] : [lerp(1.105, 1.13, (-.12 - z) / 2.4), ys(z) - .045 * (-.12 - z) / 2.38, z])
      const S = panel(k, [T, [1.13, deckAt(end) - .11, end], low(end), low(z0)], { out: [1, .3, 0], hi: [0, 2] }); ids['skirt' + s] = S.id
      panel(k, [T, low(z0), [.98, .7, .2], [1.13, 1.15, .1]], { out: [.4, 0, 1], hi: [0] })
      // two pressed ribs, the joint between its halves, the hinges at its upper edge
      const at = (t, z) => { const a = top(z), b = low(z); return a.map((v, i) => lerp(v, b[i], t)) }; for (const t of [.52, .8]) beam(k, at(t, -.26), at(t, -2.4), .03, .035, { up: S.n }); seam(k, at(.02, -1.28), at(1, -1.28), S.n)
      k.one(() => { for (const z of [-.4, -.95, -1.6, -2.2]) k.at(...at(0, z), () => box(k, .05, .035, .1, { b: .005 })) })
    }
    // the shoulder's lids over the stowage, with their ribs
    const lid = z => [lerp(.88, .9, 0), deckAt(z) + .001, z], n = [.23, 1, 0]; for (const z of [-.1, -1.2, -2.42]) seam(k, [.87, deckAt(z) - .003, z], [1.09, ys(z) + .002, z], n); for (const x of [.93, 1.0]) seam(k, [x, deckAt(-1.3) - (x - .86) * .27, -1.3], [x, deckAt(-2.35) - (x - .86) * .3, -2.35], n, .008); seam(k, lid(-.1), lid(-2.42), [0, 1, 0])
    k.one(() => { for (const z of [-.3, -.9, -1.5, -2.1]) k.at(.87, deckAt(z) + .012, z, () => box(k, .05, .025, .09, { b: .004 })) })
    if (us) { put(k, [1.127, 1.29, .5], band.n, () => (number.includes('.') ? k.at(0, 0, 0, () => signs(k, number, .095, { on: band.id }), [0, 0, 0], [.62 * (k.m.determinant() < 0 ? -1 : 1), 1, 1]) : stencil(k, number, .105, { on: band.id }))) }
    // the lamp with its bent guard, a hook on the nose
    const t = .3, gl = [lerp(N[1], S0[1], t), lerp(N[2], S0[2], t)]; k.at(.6, gl[0] + .14, gl[1] - .08, () => headlamp(k, .085, { foot: .06 })); k.at(.6, gl[0] + .245, gl[1] - .09, () => { k.lathe([[0, -.055], [.017, -.045], [.025, -.01], [.025, .025], [.018, .03]], { axis: 'z', n: 10 }); k.lathe([[.019, .028], [0, .031]], { axis: 'z', m: 'glass', n: 8 }) }); kit(k, [.56, gl[0], gl[1] - .04], [0, 1, 0], () => lampGuard(k, .56, .58, .6))
    put(k, [.48, .86, 2.41], [0, -.5, .866], () => k.at(0, 0, 0, () => { box(k, .11, .14, .05, { b: .01 }); k.at(0, .02, .02, () => pipe(k, [[-.045, 0, 0], [-.05, -.05, .05], [-.03, -.12, .06], [.03, -.12, .06], [.05, -.05, .05], [.045, 0, 0]], .017, 'metal', 6)) }, [-PI / 2, 0, 0]))
  })
  // the siren beside the lamp on the right: a drum with slits around it and a round grille in front, on a foot; a hoop to lift by at each corner of the slope
  k.at(-.385, 1.31, 2.27, () => {
    k.lathe([[0, -.095], [.05, -.09], [.074, -.06], [.08, -.02], [.082, .05], [.074, .058]], { axis: 'z', n: 18, hi: [3] }); k.lathe([[.074, .052], [0, .052]], { axis: 'z', m: 'ink', n: 16 }); k.lathe([[.026, .05], [.024, .064], [0, .066]], { axis: 'z', n: 10 }); k.lathe([[.05, .053], [.05, .06], [.044, .06], [.044, .053]].reverse(), { axis: 'z', n: 16 })
    k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; beam(k, [Math.sin(a) * .02, Math.cos(a) * .02, .057], [Math.sin(a) * .076, Math.cos(a) * .076, .057], .008, .006, { b: 0 }) } for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(Math.sin(a) * .0815, Math.cos(a) * .0815, .018, () => brick(k, .014, .004, .045, { m: 'ink', low: false }), [0, 0, -a]) } }); k.at(0, -.1, -.03, () => box(k, .06, .07, .07, { b: .008 }))
  })
  k.mirror(() => pipe(k, [[.8, 1.27, 2.0], [.8, 1.39, 1.98], [.8, 1.425, 1.93], [.8, 1.41, 1.875], [.8, 1.34, 1.86]], .013))
  driversHood(k, { open, back: !pit })
  if (rings) put(k, [-.74, 1.175, 2.24], [0, .892, .452], () => k.one(() => { for (const [r, y] of [[.12, .02], [.105, .045]]) k.lathe([[r - .014, 0], [r, -.014], [r + .014, 0], [r, .014], [r - .014, 0]].map(([a, b]) => [a, b + y]), { m: 'trim', n: 12 }) }))
  // the back: louvres before the radiator, the rest of the plate, lamps, exhaust and hooks
  const y0 = .64, y1 = deckAt(end), back = panel(k, [[.86, y1, end], [1.13, y1 - .11, end], skirts ? [1.27, y0, end] : [1.0, y0, end], skirts ? [-1.27, y0, end] : [-1.0, y0, end], [-1.13, y1 - .11, end], [-.86, y1, end]], { out: [0, 0, -1], hi: [5] }); ids.back = back.id
  k.at(0, y0 + .02, end - .012, () => { k.at(0, .275, 0, () => box(k, 1.16, .55, .02, { m: 'ink', b: 0 })); for (let i = 0; i < 13; i++) k.at(0, .025 + i * .0425, -.022, () => box(k, 1.12, .04, .01, { b: 0 }), [-.6, 0, 0]); for (const s of [1, -1]) k.at(s * .575, .275, -.02, () => box(k, .03, .57, .06, { b: .006 })); for (const y of [0, .56]) k.at(0, y, -.02, () => box(k, 1.18, .03, .06, { b: .006 })) })
  k.mirror(s => {
    k.at(.7, y1 - .1, end - .03, () => { k.lathe([[0, -.09], [.055, -.085], [.058, .03], [0, .03]], { axis: 'z', n: 14, hi: [1] }); k.at(0, 0, -.092, () => k.lathe([[0, -.006], [.044, -.002], [.044, .01]], { axis: 'z', m: 'panel', n: 14 })) }); pipe(k, [[.61, y1, end + .04], [.61, y1 + .11, end + .02], [.61, y1 + .1, end - .06], [.61, y1 - .14, end - .07]], .014)
    for (const L of [[[1.12, 1.02], [.713, .775], [.63, .775]], [[.955, .735], [.9, .9], [.847, .955], [.72, .955]], [[.86, .868], [.68, .868]]]) for (let i = 0; i + 1 < L.length; i++) beam(k, [...L[i], end - .006], [...L[i + 1], end - .006], .02, .016, { b: 0 }); seam(k, [1.17, 1.065, end], [.815, 1.065, end], [0, 0, -1], .007); seam(k, [.835, 1.2, end], [.615, .66, end], [0, 0, -1], .007); k.at(.62, .6, end + .02, () => { box(k, .08, .12, .1, { b: .012 }); pipe(k, [[-.05, -.05, -.05], [-.05, -.12, -.09], [.05, -.12, -.09], [.05, -.05, -.05]], .016, 'metal', 5) })
  }); k.at(-.84, .98, end, () => k.lathe([[.035, -.1], [.035, 0]].concat([]), { axis: 'z', m: 'frame', n: 10 })); k.at(-.84, .98, end - .1, () => k.lathe([[0, .01], [.03, .01]].reverse(), { axis: 'z', m: 'ink', n: 10 })); k.at(0, .56, end + .03, () => towHook(k, 1.1), [0, PI, 0])
  if (us) { for (const [x, y, t] of [[1.125, .9, codes[0].split('-')[0]], [1.125, .795, codes[0].split('-')[1]], [-1.105, .795, codes[1]]]) put(k, [x, y, end - .004], [0, 0, -1], () => signs(k, t, .075, { on: back.id })); for (const [x, t] of [[-.48, codes[2] ?? codes[0]], [.49, codes[1]]]) put(k, [x, 1.0745, 2.4185], [0, .892, .452], () => signs(k, t, .078, { on: ids.glacis })) }
  engineDeck(k)
  // underneath: the tub between the wheels
  k.at(0, .68, 1.55, () => box(k, 1.12, .36, 1.24, { b: .03 }))
  if (pit) { prism(k, [[pit.z1 - .01, 1.0], [pit.z1 - .01, .32], [-1.9, .32], [-2.47, .53], [-2.47, 1.0]], { m: 'main', w: 1.12, b: .02 }); prism(k, [[.9, .5], [.88, .42], [.76, .32], [pit.z1, .32], [pit.z1, .5]], { m: 'main', w: 1.12, b: .02 }) } else prism(k, [[.88, 1.0], [.88, .42], [.76, .32], [-1.9, .32], [-2.47, .53], [-2.47, 1.0]], { m: 'main', w: 1.12, b: .02 })
  return ids
}
/** The driver's hood: a leaning front plate with two flaps, a roof with two more. open: those of the driver (on the left) are folded out, and you look in at his seat. back: the walls behind it; without them it is open to the room behind. */
export function driversHood(k, { open = true, back = true } = {}) {
  const a = [.86, 1.385, 1.8], b = [.72, 1.68, 1.49], c = [.72, 1.7, 1.02], d = [.88, 1.47, .93], mid = 0.045, n = [0, .72, .69]
  k.mirror(s => {
    const left = s > 0 && open; panel(k, [a, d, c, b], { out: [1, .3, 0], hi: [2] }); k.at(.823, 1.57, 1.3, () => { box(k, .03, .13, .2, { b: .006 }); k.at(.014, .01, 0, () => box(k, .012, .03, .13, { m: 'ink', b: 0 })) }, [0, 0, .5])
    if (!left) {
      panel(k, [[mid, 1.385, 1.8], a, b, [mid, 1.68, 1.49]], { out: n, hi: [1] }); panel(k, [[mid, 1.68, 1.49], b, c, [mid, 1.7, 1.02]], { out: [0, 1, 0], hi: [1] })
      put(k, [.43, 1.545, 1.635], n, () => { k.at(0, 0, 0, () => k.plate([[-.3, -.15], [.3, -.15], [.25, .16], [-.25, .16]], .03, { b: .008 })); k.at(0, .034, .06, () => box(k, .2, .012, .04, { m: 'ink', b: 0 })); k.at(0, .035, .015, () => box(k, .26, .03, .02, { b: .004 })); k.one(() => { for (const x of [-.18, .18]) k.at(x, .035, -.14, () => k.rod(.018, .1, { axis: 'x', n: 7, b: .003 })) }) })
      put(k, [.4, 1.692, 1.25], [0, 1, .04], () => { k.plate(rect(.56, .4, .03), .022, { b: .007 }); k.at(0, .03, .1, () => pipe(k, [[-.07, 0, 0], [-.06, .03, 0], [.06, .03, 0], [.07, 0, 0]], .009)); k.one(() => { for (const z of [-.12, .12]) k.at(.28, .02, z, () => box(k, .09, .03, .06, { b: .004 })) }) })
      return
    }
    // open: the frame around the hole, the front flap down on the glacis, the roof flap out like a wing
    beam(k, [mid + .02, 1.385, 1.8], [mid + .02, 1.68, 1.49], .06, .03); beam(k, [mid + .02, 1.68, 1.49], [mid + .02, 1.7, 1.02], .06, .03); beam(k, [.04, 1.39, 1.795], [.85, 1.39, 1.795], .05, .05); beam(k, [.04, 1.7, 1.03], [.72, 1.7, 1.03], .04, .05); beam(k, [.82, 1.385, 1.79], [.7, 1.675, 1.49], .05, .03); beam(k, [.7, 1.685, 1.5], [.7, 1.7, 1.03], .04, .03)
    put(k, [.45, 1.32, 2.0], [0, .885, .466], () => { k.plate([[-.27, .17], [.27, .17], [.31, -.15], [-.31, -.15]], .03, { b: .008 }); k.at(0, .034, -.05, () => box(k, .22, .012, .035, { m: 'ink', b: 0 })); k.at(0, .035, 0, () => box(k, .28, .03, .03, { b: .004 })) }); put(k, [.93, 1.72, 1.26], [-.28, 1, 0], () => { k.plate(rect(.4, .5, .02), .02, { b: .007 }); k.one(() => { for (const z of [-.14, .14]) k.at(-.16, .024, z, () => box(k, .1, .02, .05, { b: .004 })) }) })
    k.at(.4, .84, 1.3, () => seat(k, { w: .44, l: .4, h: .24, back: .42, m: 'trim' })); k.at(.4, 1.36, 1.6, () => steeringWheel(k, .2, { tilt: .5, column: .4 }))
  }); if (back) panel(k, [c, d, flip(d), flip(c)], { out: [0, 0, -1] }); k.at(0, .83, 1.4, () => box(k, 1.36, .02, 1.0, { m: 'frame', b: 0 })); if (back) panel(k, [[.7, 1.42, .94], [.7, .83, .94], [-.7, .83, .94], [-.7, 1.42, .94]], { out: [0, 0, 1], m: 'frame' })
}
/** The two humped lids over the engine, the long vent before them and the hinged strip in the middle. */
function engineDeck(k) {
  k.at(0, deckAt(-1.02) + .005, -1.02, () => k.loft([{ y: 0, p: rect(1.62, .24, .03) }, { y: .05, p: rect(1.56, .2, .03) }], { hi: [1] })); for (const s of [1, -1]) k.at(s * .41, deckAt(-1.72), -1.72, () => { k.plate(rect(.78, .98, .02), .015, { b: .004 }); k.at(0, .015, 0, () => k.loft([{ y: 0, p: rect(.72, .88, .02) }, { y: .02, p: rect(.72, .88, .02) }, { y: .085, p: rect(.54, .68, .02) }, { y: .09, p: rect(.52, .66, .02), hi: true }], {})) }, [-.064, 0, 0])
  k.at(0, deckAt(-1.8) + .012, -1.8, () => box(k, .05, .025, 1.3, { b: .004 }), [-.064, 0, 0]); for (const s of [1, -1]) for (const z of [-1.45, -2.1]) k.at(s * .8, deckAt(z) + .02, z, () => pipe(k, [[0, -.02, -.07], [0, .03, -.06], [0, .03, .06], [0, -.02, .07]], .009))
}
/** Its wheel: the combat wheel with a raised dish and a ring of bolts, all six driven, so each has a hub that stands out, with a ring of bolts of its own. */
export const wheel8 = (k, r, w) => {
  const h = w / 2, q = r * .64, lx = (p, o) => k.lathe(p, { axis: 'x', n: 18, ...o }); howitzerWheel(k, r, w); lx([[q * .27, h * .78], [q * .27, h * .96], [q * .24, h], [q * .15, h * 1.03], [q * .14, h * 1.28], [q * .11, h * 1.32], [0, h * 1.33]], { hi: [1, 4] })
  k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(h * .99, Math.cos(a) * q * .205, Math.sin(a) * q * .205, () => lx([[r * .018, 0], [r * .016, r * .025], [0, r * .028]], { n: 6, m: 'metal' })) } })
}
/** The six wheels with axles and springs. */
export function greyhoundWheels(rig) {
  const Z = [1.5, -.53, -1.75]; roll(rig, Z.map(z => [.965, z, .51, .25]), wheel8, { steer: 1 })
  rig.add('drive', null, k => real(k, () => { for (const z of Z) { k.at(0, .51, z, () => axle(k, .86, { off: .1, r: .05 })); if (z > 0) for (const s of [1, -1]) k.at(s * .7, .6, z, () => leafSpring(k, .95, { arch: .06, n: 2, w: .06 })) } }))
}
/** Things that lie on it: shovel and axe on the shoulders, cans behind, whip aerials. */
export function greyhoundKit(k) {
  kit(k, [.98, 1.385, .35], [.23, 1, 0], () => tool(k, 'shovel', .72)); kit(k, [-.98, 1.385, .4], [-.23, 1, 0], () => tool(k, 'axe', .7)); kit(k, [.99, 1.3, -1.0], [0, 1, 0], () => aerial(k, 2.1)); kit(k, [-.99, 1.3, -1.0], [0, 1, 0], () => aerial(k, .9))
}

// ================================================================ the M8's turret: drawn around the middle of its ring, y = 0 on the deck
const wallR = y => lerp(.79, .635, (y - .04) / .56)
function turret8(k, army) {
  const P = eggPlan(.79, .84, .44), Q = eggPlan(.635, .66, .37), p = P.map(q => q.map(v => v * .95)), q = Q.map(a => a.map(v => v * .94))
  k.lathe([[.85, -.02], [.85, .03], [.82, .045], [.7, .045]], { n: 36, hi: [1] }); k.loft([{ y: .04, p: P }, { y: .6, p: Q }], { soft: true, top: false, low: false }); rimStrip(k, Q, q, .6); well(k, p.map(a => a.map(v => v * .97)), -.0, q, .6)
  // the roof covers only its front half
  const at = .16, F = Q.filter(a => a[1] > at), cut = Math.sqrt(.635 ** 2 - at ** 2), L = F.filter(a => a[0] > 0), roof = [...L, [cut, at], [-cut, at], ...F.filter(a => a[0] < 0)]
  k.at(0, .585, 0, () => k.plate(roof, .035, { b: .012 })); k.at(0, .625, .42, () => k.lathe([[.05, 0], [.05, .02], [.03, .035], [0, .035]], { n: 12 })); beam(k, [-cut + .01, .59, at], [cut - .01, .59, at], .035, .06)
  // the plate behind through which the gun comes out, the rail around it, three seams
  put(k, [0, .33, -wallR(.33) - .005], [0, .27, -1], () => { k.plate([[-.15, -.2], [-.12, -.23], [.12, -.23], [.15, -.2], [.15, .2], [.12, .23], [-.12, .23], [-.15, .2]], .025, { b: .008 }); k.one(() => { for (const x of [-.12, .12]) for (const z of [-.17, 0, .17]) k.at(x, .026, z, () => k.lathe([[.014, 0], [0, .01]], { n: 5 })) }) })
  const R = .8; k.mirror(() => { pipe(k, Array.from({ length: 11 }, (_, i) => { const a = lerp(.95, PI - .26, i / 10); return [Math.sin(a) * R, .3, Math.cos(a) * R] }), .012, 'main', 5); k.one(() => { for (const a of [1.0, 1.55, 2.1, 2.75]) beam(k, [Math.sin(a) * wallR(.3), .3, Math.cos(a) * wallR(.3)], [Math.sin(a) * (R + .01), .3, Math.cos(a) * (R + .01)], .02, .025) }) })
  if (army !== 'su') for (const s of [1, -1]) k.at(0, 0, 0, () => wrapMark(k, army, .19 * M, (u, v) => { const y = .36 + v / M, a = 1.13 - u / M / wallR(y) * s * (s > 0 ? 1 : -1), r = wallR(y); return [s * Math.sin(a) * r * M, y * M, Math.cos(a) * r * M] }), [0, 0, 0], 1 / M)
  // inside: two seats, the rounds on the wall, the breech guard
  for (const s of [1, -1]) { k.at(s * .33, .12, -.28, () => { k.lathe([[0, 0], [.15, 0], [.16, .02], [.15, .05], [0, .06]], { m: 'trim', n: 16, hi: [2] }); k.at(0, -.12, 0, () => k.lathe([[.025, 0], [.025, .12]], { m: 'metal', n: 6 })) }); k.one(() => { for (let i = 0; i < 6; i++) { const a = PI - .55 - i * .17; k.at(s * Math.sin(a) * .62, .1, Math.cos(a) * .62, () => k.lathe([[.03, 0], [.03, .2], [.02, .24], [.02, .29], [0, .33]], { m: 'metal', n: 7 })) } }) }
  // packs and a bedroll hang on the rail
  for (const s of [1, -1]) for (const [a, w, h, m] of [[1.72, .3, .3, 'trim'], [2.12, .28, .28, 'trim'], [2.5, .3, .3, 'trim']]) put(k, [s * Math.sin(a) * .82, .05, Math.cos(a) * .82], [s * Math.sin(a), .2, Math.cos(a)], () => k.at(0, 0, 0, () => pack(k, w, h, .15, m), [PI / 2, 0, 0]))
}
/** The gun shield of the M8 with its 37 mm gun, around the trunnions: a cast roll with round ends, the .30 on the right, the sight on the left. */
function gun37(k) {
  const row = (x, r, f) => Array.from({ length: 14 }, (_, i) => { const a = i < 10 ? lerp(-1.72, 1.72, i / 9) : lerp(1.9, 4.38, (i - 10) / 3); return i < 10 ? [x, Math.sin(a) * r * 1.02, Math.cos(a) * r * f] : [x, Math.sin(a) * r * .94, Math.cos(a) * r * .5 - .02] })
  skin(k, [[-.42, .15, .7], [-.41, .2, .85], [-.37, .245, .97], [-.3, .272, 1.03], [-.15, .285, 1.06], [0, .288, 1.07], [.15, .285, 1.06], [.3, .272, 1.03], [.37, .245, .97], [.41, .2, .85], [.42, .15, .7]].map(a => row(...a)), { soft: true })
  k.lathe([[.115, .24], [.112, .325], [.09, .345], [.075, .345]], { axis: 'z', n: 18, hi: [1] }); k.lathe([[.072, .3], [.07, .62], [.06, .64], [.056, .7], [.043, 1.62], [.043, 1.64], [.05, 1.645], [.05, 1.68], [.026, 1.68]], { axis: 'z', n: 16, hi: [1, 5] }); k.lathe([[.026, 1.68], [.024, 1.5], [0, 1.5]], { axis: 'z', m: 'ink', n: 10 })
  k.at(-.19, .02, .27, () => { k.lathe([[.05, 0], [.046, .05], [.034, .055]], { axis: 'z', n: 12, hi: [1] }); k.lathe([[.026, .03], [.026, .2], [0, .2]], { axis: 'z', m: 'frame', n: 9 }) }); k.at(.2, .05, .265, () => { k.lathe([[.045, 0], [.04, .05], [.026, .055]], { axis: 'z', n: 12, hi: [1] }); k.lathe([[.028, .05], [0, .05]], { axis: 'z', m: 'ink', n: 10 }) })
  k.at(0, 0, -.42, () => { box(k, .15, .17, .4, { m: 'frame', b: .015 }); for (const s of [1, -1]) k.at(s * .13, 0, -.16, () => box(k, .012, .2, .5, { m: 'metal', b: 0 })) })
  return { mouth: [[0, 0, 1.7]] }
}
/** The ring of the heavy machine gun (M49C) over an open turret: R its radius, y its height; posts: the angles where its three posts stand (0 = in front). Each post is a flat steel bar outside the wall, fixed to it at half its height (foot), with a bracket under the ring that reaches to one side. out: how far the posts stand from the middle. */
export function skateRing(k, R, y, posts, { foot = .36, out = .67, wall = r => r } = {}) {
  k.at(0, y, 0, () => k.lathe([[R - .04, -.045], [R + .035, -.045], [R + .04, -.035], [R + .04, .035], [R + .03, .045], [R - .005, .045], [R - .01, 0], [R - .04, 0], [R - .04, -.045]], { n: 34, hi: [3] }))
  for (const [a, side] of posts) k.at(0, 0, 0, () => {
    k.at(0, (foot + y - .04) / 2, out, () => box(k, .075, y - .04 - foot, .035, { b: .006 })); panel(k, [[-.0375, foot + .02, out], [.0375, foot + .02, out], [.02, foot - .06, wall(foot - .06) + .012], [-.02, foot - .06, wall(foot - .06) + .012]], { out: [0, 0, 1], th: .03 }); k.at(side * .09, y - .065, out - .04, () => box(k, .3, .035, .12, { b: .006 })); k.at(side * .09, y - .1, out + .012, () => box(k, .3, .09, .014, { b: .003 }))
    k.one(() => { for (const x of [-.02, .04, .1, .16]) k.at(side * x + side * .02, y - .1, out + .02, () => k.lathe([[.01, 0], [0, .008]], { axis: 'z', n: 5 })) })
  }, [0, a, 0])
}

// M8 Greyhound: a flat wide hull on six wheels, one pair in front and two close behind, folded wings over the front wheels, a deep waist with mines, skirts behind, and a small round turret open at the back with a thin 37 mm gun and a ring for the .50 above it.
models['us-greyhound-m8'] = {
  family: 'us-greyhound', real: true, paint: US, paints: { uk: { main: '#525a38' }, fr: { main: '#5b5c3a' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    greyhoundWheels(rig)
    rig.add('body', null, k => real(k, () => {
      const ids = greyhoundHull(k, { army, tail: true }); greyhoundKit(k)
      if (army !== 'su') { const n = [0, .892, .452]; kit(k, [0, 1.17, 2.225], n, () => painted(k, ids.glacis, () => wrapMark(k, army, .22 * M))); for (const s of [1, -1]) { kit(k, [s * 1.212, .96, -.72], [s * .955, .29, 0], () => painted(k, ids['skirt' + s], () => wrapMark(k, army, .22 * M))) } }
    }))
    const at = v => v.map(x => x * M), tur = rig.node(null, at([0, deckAt(-.05), -.05])), g = rig.node(tur, at([0, .335, .67]))
    rig.add('turret', tur, k => real(k, () => turret8(k, army)))
    rig.main = rig.add('main', g, k => { let r; real(k, () => { r = gun37(k) }); return { mouth: r.mouth.map(at) } })
    // the ring with its .50
    const up = .84, top = rig.node(tur, at([0, up, -.03])); rig.add('secondary', top, k => real(k, () => {
      k.at(0, -up, .03, () => skateRing(k, .56, up, [[1.5, -1], [-1.5, 1], [PI - .32, 1]], { wall: wallR })); k.at(0, .055, .5, () => { box(k, .16, .05, .14, { b: .01 }); k.lathe([[.04, 0], [.035, .1], [0, .1]], { n: 10 }); for (const s of [1, -1]) k.at(s * .055, .15, -.02, () => box(k, .014, .13, .16, { m: 'frame', b: 0 })); k.at(0, .2, 0, () => browning50(k)) })
    }))
    return { tur }
  },
}

// ================================================================ the M20: a low open box in place of the turret
const PIT = { x: .8, z0: .92, z1: -.74 }, RING = { r: .57, y: 2.01, z: -.24 }
/** The open box on the deck: a short plate over the driver's hood, a three-cornered one at each front corner, sides that lean in above an upright strip, and a room below it with two benches. */
function openBox(k) {
  const F = [.74, 1.81, .87], c = [.72, 1.7, 1.03], d = [.88, 1.47, .93], e = [.88, 1.565, .922], R = [.74, 1.81, -.67], r1 = [.88, 1.565, -.77], r0 = [.88, 1.45, -.8]
  panel(k, [F, c, flip(c), flip(F)], { out: [0, .5, 1], hi: [3], th: .02 }); panel(k, [R, r1, flip(r1), flip(R)], { out: [0, .3, -1], hi: [3], th: .02 }); panel(k, [r1, r0, flip(r0), flip(r1)], { out: [0, 0, -1], th: .02 })
  k.mirror(s => {
    panel(k, [F, c, d, e], { out: [1, .4, .6], th: .02, hi: [0] }); const S = panel(k, [F, e, r1, R], { out: [1, .5, 0], hi: [3], th: .02 }); panel(k, [e, d, r0, r1], { out: [1, 0, 0], th: .02 })
    // loops for straps: three on the strip, two rows of two and one more on the leaning side
    const loop = (at, n) => put(k, at, n, () => pipe(k, [[-.05, 0, 0], [-.045, .022, 0], [.045, .022, 0], [.05, 0, 0]], .008, 'main', 5), [0, 0, 1].map(v => v)), side = (y, z) => [lerp(.88, .74, (y - 1.565) / .245), y, z]
    k.one(() => { for (const z of [.55, .02, -.58]) put(k, [.882, 1.51, z], [1, 0, 0], () => pipe(k, [[0, 0, -.05], [0, .024, -.045], [0, .024, .045], [0, 0, .05]].map(([x, y, q]) => [q, y, x]), .008, 'main', 5)); for (const [y, z] of [[1.62, -.24], [1.62, -.55], [1.775, -.24], [1.775, -.55], [1.775, .45]]) put(k, side(y, z), S.n, () => pipe(k, [[-.045, 0, 0], [-.04, .02, 0], [.04, .02, 0], [.045, 0, 0]], .007, 'main', 5)) })
    // the post of the ring: a pressed channel, wide above, bolted to the wall
    const n = S.n, up = [.575, 2.055, .02], fold = [.645, 2.05, .02], foot = side(1.63, .02).map((v, i) => v + n[i] * .035), w0 = .115, w1 = .075
    panel(k, [[up[0], up[1], up[2] + w0], [fold[0], fold[1], fold[2] + w0], [fold[0], fold[1], fold[2] - w0], [up[0], up[1], up[2] - w0]], { out: [0, 1, 0], th: .018 }); panel(k, [[fold[0], fold[1], .02 + w0], [foot[0], foot[1], .02 + w1], [foot[0], foot[1], .02 - w1], [fold[0], fold[1], .02 - w0]], { out: [1, .3, 0], th: .018, hi: [0] })
    for (const q of [1, -1]) beam(k, [fold[0] - .02, fold[1] - .02, .02 + q * (w0 - .01)], [foot[0] - .012, foot[1], .02 + q * (w1 - .008)], .016, .055, { up: n }); k.one(() => { for (const [t, q] of [[.08, 1], [.08, -1], [.42, 1], [.42, -1]]) put(k, [lerp(foot[0], fold[0], t), lerp(foot[1], fold[1], t), .02 + q * .05], n, () => k.lathe([[.014, 0], [.012, .012], [0, .014]], { n: 6, m: 'main' })); for (const q of [-.08, -.03, .03, .08]) k.at(.615, 2.057, .02 + q, () => k.lathe([[.014, 0], [.012, .012], [0, .014]], { n: 6, m: 'main' })) })
  })
  // the post behind
  panel(k, [[.13, 2.055, RING.z - .55], [.11, 2.05, -.9], [-.11, 2.05, -.9], [-.13, 2.055, RING.z - .55]], { out: [0, 1, 0], th: .018 }); panel(k, [[.11, 2.05, -.9], [.09, 1.93, -.9], [.075, 1.58, -.8], [-.075, 1.58, -.8], [-.09, 1.93, -.9], [-.11, 2.05, -.9]], { out: [0, 0, -1], th: .02, hi: [0, 4] }); for (const s of [1, -1]) { beam(k, [s * .09, 2.04, -.875], [s * .08, 1.93, -.875], .016, .05, { up: [0, 0, 1] }); beam(k, [s * .08, 1.93, -.875], [s * .066, 1.6, -.778], .016, .05, { up: [0, 0, 1] }) }
  // the ring: a channel with a lip above and below
  k.at(0, RING.y, RING.z, () => k.lathe([[RING.r - .03, -.055], [RING.r + .025, -.055], [RING.r + .03, -.043], [RING.r + .006, -.038], [RING.r + .006, .03], [RING.r + .034, .034], [RING.r + .036, .05], [RING.r - .02, .055], [RING.r - .03, .03], [RING.r - .03, -.055]], { n: 40, hi: [6] }))
}
/** What is inside: the floor, lockers over the wheels, benches of three boards, the gunner's step, the wireless on the right, packs and water on the left, tubes with rockets behind. */
function insideM20(k) {
  const { x, z0, z1 } = PIT; k.at(0, .515, (z0 + z1) / 2, () => box(k, 1.12, .02, z0 - z1, { b: 0 })); k.one(() => { for (const q of [-.36, -.18, 0, .18, .36]) k.at(q, .53, (z0 + z1) / 2, () => brick(k, .05, .012, z0 - z1 - .02)) })
  k.mirror(() => {
    panel(k, [[.56, .5, z0], [.56, .5, z1], [.56, 1.16, z1], [.56, 1.16, z0]], { out: [-1, 0, 0], th: .015 }); panel(k, [[.56, 1.16, z0], [.56, 1.16, z1], [x + .05, 1.16, z1], [x + .05, 1.16, z0]], { out: [0, 1, 0], th: .015 }); panel(k, [[x + .05, 1.16, z0], [x + .05, 1.16, z1], [x + .05, 1.46, z1], [x + .05, 1.46, z0]], { out: [-1, 0, 0], th: .015 })
    panel(k, [[.7, .83, .95], [.7, .83, 1.85], [.7, 1.38, 1.8], [.7, 1.42, .95]], { out: [-1, 0, 0], m: 'frame', th: .015 })
    // the bench: three boards on a locker
    k.at(.41, .7, .35, () => box(k, .25, .36, .82, { b: .012 })); for (const q of [-.095, 0, .095]) k.at(.41 + q, .905, .33, () => box(k, .085, .03, .96, { m: 'trim', b: .008 }))
  })
  panel(k, [[x + .05, .5, z1], [x + .05, 1.46, z1], [-x - .05, 1.46, z1], [-x - .05, .5, z1]], { out: [0, 0, 1], th: .015 }); panel(k, [[.7, .5, z0], [.7, .83, z0], [-.7, .83, z0], [-.7, .5, z0]], { out: [0, 0, -1], th: .015 })
  // the commander's table, folded down behind the front edge
  k.at(0, 1.29, .825, () => { box(k, .48, .22, .035, { b: .006 }); k.at(0, .11, .016, () => k.rod(.012, .44, { axis: 'x', n: 7, b: .003 })); for (const q of [-.17, .17]) k.at(q, 0, -.02, () => box(k, .03, .2, .01, { b: .003 })) })
  k.at(0, .52, -.42, () => { k.lathe([[.1, 0], [.03, .03], [.03, .3], [.08, .32]], { n: 10 }); for (const q of [-.1, 0, .1]) k.at(0, .34, q, () => box(k, .34, .025, .09, { m: 'trim', b: .006 })) })
  // on the right the wireless with its dials, on the left canvas rolls and a box, behind the tubes and the water can
  k.at(-.72, 1.165, .42, () => { k.at(0, .13, 0, () => box(k, .22, .25, .78, { m: 'frame', b: .012 })); k.one(() => { for (const z of [-.26, 0, .26]) { k.at(.112, .15, z, () => brick(k, .006, .1, .16, { m: 'metal' })); for (const q of [-.06, .06]) k.at(.115, .06, z + q, () => brick(k, .02, .03, .03, { m: 'accent' })) } }) }); for (const z of [.2, .62]) k.at(-.72, 1.28, z, () => box(k, .235, .27, .03, { m: 'trim', b: .004 }))
  k.at(.71, 1.165, .5, () => pack(k, .22, .26, .5)); k.at(.71, 1.165, -.05, () => box(k, .2, .3, .3, { b: .012 })); k.at(.7, 1.165, -.45, () => pack(k, .24, .24, .3)); for (const y of [1.2, 1.29]) k.at(-.32, y, z1 + .07, () => { k.lathe([[0, 0], [.04, 0], [.04, .64], [0, .64]], { axis: 'x', m: 'frame', n: 10 }); k.at(.38, 0, 0, () => k.lathe([[.043, 0], [.043, .06]], { axis: 'x', m: 'trim', n: 10 })) })
  kit(k, [-.42, .53, -.5], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .95); k.at(-.71, 1.165, -.4, () => box(k, .2, .2, .28, { b: .012 }))
}
/** The things on the deck of the M20: on the left the shovel with its blade under a bent guard and the axe beside it, on the right the mattock in two parts, the tow rope from the right shackle over the nose, along the right side and across the back. */
function kitM20(k) {
  const y = (x, z) => deckAt(z) - (Math.abs(x) - .86) * .28, on = (x, z, h = 0) => [x, y(x, z) + h, z], n = s => [s * .27, 1, 0]
  // the guard: a band over the blade, open in front and behind
  bent(k, [[1.155, 1.385], [1.15, 1.45], [1.115, 1.51], [1.05, 1.545], [.97, 1.55], [.905, 1.525], [.875, 1.475]], .92, 1.15, .012, { soft: true })
  put(k, on(1.0, 1.0, .035), [.2, 1, 0], () => k.plate([[-.1, -.13], [-.112, .03], [-.08, .13], [0, .19], [.08, .13], [.112, .03], [.1, -.13]], .012, { m: 'frame', b: .004 }))
  pipe(k, [on(1.0, .9, .045), on(1.0, .6, .032), on(1.0, .3, .026)], .016, 'trim', 8); pipe(k, [on(1.0, .31, .026), on(1.045, .25, .026), on(1.045, .18, .026), on(.955, .18, .026), on(.955, .25, .026), on(1.0, .31, .026)], .011, 'trim', 6)
  pipe(k, [on(1.066, .94, .03), on(1.072, .6, .024), on(1.066, .3, .024), on(1.062, -.02, .024)], .016, 'trim', 8)
  put(k, on(1.045, 0, .008), n(1), () => k.plate([[-.095, -.03], [-.095, .03], [.03, .036], [.085, .055], [.095, .055], [.095, -.055], [.085, -.055], [.03, -.036]].map(([a, b]) => [a, b]), .034, { m: 'frame', b: .006 }))
  for (const z of [.55, .3]) { put(k, on(1.035, z, .052), n(1), () => box(k, .12, .008, .028, { m: 'frame', b: .002 })); for (const x of [.978, 1.092]) put(k, on(x, z, .026), n(1), () => box(k, .008, .05, .028, { m: 'frame', b: .002 })) }
  // the mattock: its helve with the thick end behind, its head beside it with the eye in the middle
  pipe(k, [on(-1.072, .93, .024), on(-1.074, .4, .024), on(-1.074, .05, .024)], .017, 'trim', 8); k.at(...on(-1.074, .06, .026), () => k.lathe([[0, -.14], [.02, -.14], [.029, -.12], [.027, -.05], [.017, 0]], { axis: 'z', m: 'trim', n: 9 }))
  for (const z of [.75, .37]) put(k, on(-1.074, z), n(-1), () => { box(k, .065, .05, .028, { m: 'frame', b: .006 }) })
  put(k, on(-.985, .38, .006), n(-1), () => { k.plate([[-.02, -.05], [-.016, -.2], [-.05, -.255], [.05, -.255], [.022, -.2], [.03, -.05], [.03, .05], [.014, .18], [.004, .25], [-.012, .18], [-.02, .05]], .03, { m: 'frame', b: .005 }); k.lathe([[.026, 0], [.047, 0], [.047, .055], [.026, .055], [.026, 0]], { m: 'frame', n: 12, hi: [2] }); k.at(0, .032, 0, () => k.lathe([[.026, 0], [0, 0]], { m: 'ink', n: 10 })) })
  for (const s of [1, -1]) kit(k, [s * .985, 1.31, -.94], [0, 1, 0], () => aerial(k, s > 0 ? 2.2 : 1.1))
  const rope = [[-.5, .81, 2.49], [-.56, .86, 2.535], [-.63, .97, 2.555], [-.68, 1.05, 2.53], [-.72, 1.105, 2.42], [-.775, 1.205, 2.2], [-.86, 1.345, 1.93], [-.9, 1.405, 1.8], [-.94, 1.43, 1.4], [-.935, 1.465, 1.0], [-.905, 1.485, .8], [-.905, 1.485, -.6], [-.88, 1.42, -.95], [-.83, 1.36, -1.6], [-.8, 1.3, -2.2], [-.66, 1.28, -2.46], [-.3, 1.27, -2.49], [.3, 1.27, -2.49], [.55, 1.26, -2.5], [.6, 1.16, -2.54]]; pipe(k, rope, .013, 'metal', 6); put(k, [-.48, .775, 2.485], [1, 0, 0], () => k.lathe([[.024, -.012], [.046, -.012], [.046, .012], [.024, .012], [.024, -.012]], { m: 'metal', n: 12 })); k.at(.6, 1.1, -2.56, () => k.lathe([[.035, -.014], [.055, -.014], [.055, .014], [.035, .014], [.035, -.014]], { axis: 'z', m: 'metal', n: 12 }))
  // packs of the crew behind the box and folded canvas on one of the lids
  kit(k, [0, deckAt(-1.02) + .06, -1.02], [0, 1, 0], () => bedroll(k, 1.7, .15)); k.at(.56, 1.42, -.98, () => pack(k, .32, .28, .2)); k.at(-.41, deckAt(-1.72) + .095, -1.7, () => { k.loft([{ y: 0, p: rect(.5, .6, .05) }, { y: .03, p: rect(.54, .64, .06) }, { y: .06, p: rect(.48, .58, .06) }], { m: 'trim' }); k.one(() => { for (const x of [-.14, .14]) k.at(x, .035, 0, () => box(k, .03, .066, .66, { m: 'frame', b: .005 })) }) }, [-.064, 0, 0])
}
/** The carriage of the ring mount M49: it rides on the ring at y = 0, in front, and carries the pin of the .50 at h. */
export function mount49(k, h = .2) {
  box(k, .2, .03, .16, { b: .006 }); for (const s of [1, -1]) k.at(s * .085, -.03, .02, () => box(k, .04, .09, .07, { b: .008 })); k.lathe([[.052, 0], [.045, .02], [.04, h * .5], [.05, h * .52], [.05, h * .62], [0, h * .62]], { n: 12, hi: [4] }); k.at(.075, h * .32, 0, () => k.rod(.014, .06, { axis: 'x', m: 'metal', n: 7 }))
  for (const s of [1, -1]) { k.at(s * .055, h * .82, .0, () => box(k, .014, h * .56, .1, { m: 'frame', b: 0 })); beam(k, [s * .055, h * .9, 0], [s * .055, h * .78, -.3], .012, .05, { m: 'frame' }) } pipe(k, [[.03, -.02, -.02], [.03, -.13, -.05], [-.03, -.13, -.05], [-.03, -.02, -.02]], .009, 'main', 5)
}

// M20 armoured utility car, Ford, built from July 1943, with the ring mount M49 of the first year, as it served with the 4th Armored Division in France in 1944: the hull of the M8 without a turret. In its place a low open box with leaning sides and benches, over it on three posts a wide ring with the .50.
models['us-greyhound-m20'] = {
  family: 'us-greyhound', real: true, paint: US, paints: { fr: { main: '#5b5c3a' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    greyhoundWheels(rig)
    rig.add('body', null, k => real(k, () => {
      const ids = greyhoundHull(k, { army, number: 'U.S.A. 6011763-S', codes: ['4^-25C', 'D-4', '4^25C'], pit: PIT, tail: true, rings: false }); insideM20(k); openBox(k); kitM20(k)
      if (army !== 'su') { kit(k, [0, 1.17, 2.225], [0, .892, .452], () => { painted(k, ids.glacis, () => { wrapMark(k, army, .19 * M); k.one(() => { for (let i = 0; i < 3; i++) arcBand(k, .205 * M, .255 * M, i * PI * 2 / 3, (i + 1) * PI * 2 / 3) }) }) }); for (const s of [1, -1]) kit(k, [s * 1.212, .96, -.72], [s * .955, .29, 0], () => painted(k, ids['skirt' + s], () => wrapMark(k, army, .2 * M))) }
    }))
    // the gun runs around the ring
    const at = v => v.map(x => x * M), tur = rig.node(null, at([0, RING.y + .055, RING.z])), g = rig.node(tur, at([0, .22, RING.r]))
    rig.add('turret', tur, k => real(k, () => k.at(0, .015, RING.r, () => mount49(k, .22))))
    let mouth; rig.main = rig.add('main', g, k => real(k, () => { mouth = browning50(k) })); rig.main = { ...rig.main, mouth: [at(mouth)] }
    return { tur }
  },
}
/** A part of a flat white ring on Y = 0, from radius a to b, from angle f to t: the broken circle around the star of 1944. */
export function arcBand(k, a, b, f, t, m = 'accent') { const n = 8; begin(k, m); for (let i = 0; i < n; i++) { const p = lerp(f, t, i / n), q = lerp(f, t, (i + 1) / n), P = (r, x) => [Math.sin(x) * r, .01, Math.cos(x) * r]; k.quad(P(a, p), P(b, p), P(b, q), P(a, q), [0, 1, 0]) } }
