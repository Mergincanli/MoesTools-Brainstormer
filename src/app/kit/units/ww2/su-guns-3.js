// Soviet howitzers on the M-30 carriage, two anti-aircraft guns, the bottle thrower and the buried flamethrower, ready to fire, the crews away.
// All in metres inside real(): +X is the left of the gun (where the layer sits), +Z its muzzle, y = 0 the ground. Measured on photographs of museum guns with several cameras at once; the main sizes are those of the service manuals.
import { rect } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'
import { bar, begin, face, flank, round } from './uk-gun-17pdr.js'
import { M, beam, bent, box, brick, gunTube, pipe, put, real, rivets, roll, tire } from './rolling.js'
import { GREEN, cut, ported, ribTread } from './su-guns.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), ly = (k, prof, o) => k.lathe(prof, { n: 14, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 20, ...o })
/** Runs fn(a, i) n times round the X axis. */
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A six-sided nut on a stud that looks along n. */
const nut = (k, at, n, r = .012, m = 'main') => put(k, at, n, () => k.lathe([[r, 0], [r * .93, r * .85], [r * .42, r * .95], [0, r * 1.45]], { n: 6, m }))
/** A round bar through points, closed at both ends. */
const stick = (k, pts, r, m = 'main', n = 8) => { pipe(k, pts, r, m, n); for (const [a, b] of [[pts[0], pts[1]], [pts.at(-1), pts.at(-2)]]) put(k, a, sub(a, b), () => k.lathe([[r, -.001], [r * .8, r * .25], [0, r * .3]], { n, m })) }
/** A closed turned shape between two places: cylinders, drums. prof: [[r, along]...] from the first place on. */
const turned = (k, a, b, prof, o = {}) => { const d = sub(b, a), l = Math.hypot(...d); put(k, a, d, () => ly(k, prof.map(([r, t]) => [r, t * l]), o), Math.abs(unit(d)[1]) > .95 ? [0, 0, 1] : [0, 1, 0]) }
/** The corners of a flat ring sector with round corners: a kidney-shaped opening in a hand wheel. */
const kidney = (c, h, r0, r1, q = .012) => { const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r, 0], e = q / r1, f = q / r0; return [P(c - h, r0 + q), P(c - h, r1 - q), P(c - h + e, r1), P(c - h * .35, r1), P(c + h * .35, r1), P(c + h - e, r1), P(c + h, r1 - q), P(c + h, r0 + q), P(c + h - f, r0), P(c, r0), P(c - h + f, r0)] }
/** A hand wheel cut from a disc with N kidney-shaped holes, a round rim, its grip at angle g: it looks along -Z. */
export function diskWheel(k, r, N, { g = 0, from = 0, hole = .62, m = 'main' } = {}) {
  const O = Array.from({ length: 26 }, (_, i) => [Math.cos(i / 26 * PI * 2) * (r - .012), Math.sin(i / 26 * PI * 2) * (r - .012), 0])
  cut(k, O, Array.from({ length: N }, (_, i) => kidney(from + i / N * PI * 2, PI / N * hole, r * .36, r * .76)), { m, th: .01, out: [0, 0, -1] })
  lz(k, [[r - .016, -.006], [r - .008, -.014], [r + .003, -.01], [r + .006, .004], [r - .004, .018], [r - .014, .016], [r - .016, -.006]], { m, n: 26, hi: [1] }); lz(k, [[0, -.03], [.018, -.03], [.024, -.012], [.03, -.002]], { m, n: 14 }); lz(k, [[.03, .008], [.024, .03], [0, .03]], { m, n: 14 })
  k.at(Math.cos(g) * r * .84, Math.sin(g) * r * .84, 0, () => lz(k, [[0, -.085], [.012, -.083], [.0145, -.07], [.01, -.012], [.012, 0]], { m: 'metal', n: 10 }))
}

// ================================================================ the carriage of the M-30 and the D-1
/** The disc wheel of both howitzers: a disc that swells out to a flange with eight nuts and a round hub cap; round it sixteen bolts, in pairs under eight straps, and two bow-shaped hand grips. blocks: the later tyre with notched shoulders, else seven grooves. */
export function wheel30(k, r, w, blocks) {
  const h = w / 2, q = .457, on = (a, R, x) => [x, Math.cos(a) * R, Math.sin(a) * R]
  tire(k, r, w, { tread: 'none', rim: .75 }); if (blocks) ribTread(k, r, h, 46); else k.one(() => { for (const x of [-.6, -.4, -.2, 0, .2, .4, .6]) lx(k, [[r * (Math.abs(x) > .5 ? .999 : 1.002), h * x - .003], [r * (Math.abs(x) > .5 ? .999 : 1.002), h * x + .003]], { m: 'ink', n: 40 }) })
  lx(k, [[q, .052], [q * 1.03, .066], [q * 1.0, .076], [q * .965, .068], [q * .955, .03], [q * .93, .012], [q * .87, .01], [q * .8, .016], [q * .6, .034], [q * .42, .062], [q * .37, .068]], { m: 'main', n: 44, hi: [1, 6] })
  lx(k, [[q * .37, .066], [q * .36, .078], [q * .34, .08], [q * .2, .082]], { m: 'main', n: 28, hi: [1] }); lx(k, [[q * .19, .08], [q * .18, .098], [q * .145, .102], [q * .145, .118]], { m: 'main', n: 22, hi: [1] }); lx(k, [[q * .145, .116], [q * .14, .135], [q * .115, .155], [q * .06, .168], [0, .172]], { m: 'main', n: 20, soft: true }); lx(k, [[q * .152, .116], [q * .152, .124], [q * .14, .124]], { m: 'main', n: 20 }); lx(k, [[.011, .168], [.009, .18], [0, .181]], { m: 'metal', n: 8 })
  k.one(() => ring(8, a => nut(k, on(a, q * .265, .081), [1, 0, 0], .013)))
  // sixteen bolts under eight straps
  const step = PI / 4; k.one(() => ring(8, c => { begin(k, 'main'); const N = 4, H = .18, R0 = q * .735, R1 = q * .8, x = .03; for (let i = 0; i < N; i++) { const t = c - H + i / N * H * 2, u = t + H * 2 / N; face(k, on(t, R0, x), on(u, R0, x), on(u, R1, x), on(t, R1, x), [1, 0, 0]); for (const [R, e] of [[R0, -1], [R1, 1]]) face(k, on(t, R, x), on(u, R, x), on(u, R, x - .014), on(t, R, x - .014), [0, Math.cos(c) * e, Math.sin(c) * e]) } for (const e of [1, -1]) face(k, on(c + e * H, R0, x), on(c + e * H, R1, x), on(c + e * H, R1, x - .014), on(c + e * H, R0, x - .014), [0, -Math.sin(c) * e, Math.cos(c) * e]) }, step / 2))
  k.one(() => ring(8, c => { for (const e of [1, -1]) k.at(...on(c + e * .135, q * .767, .03), () => lx(k, [[.013, 0], [.011, .008], [0, .012]], { n: 6, m: 'main' })) }, step / 2))
  for (const c of [step * 1.5, step * 5.5]) pipe(k, [on(c - .17, q * .76, .03), on(c - .2, q * .82, .055), on(c - .12, q * .87, .066), on(c + .12, q * .87, .066), on(c + .2, q * .82, .055), on(c + .17, q * .76, .03)], .009, 'main', 6)
  lx(k, [[0, -.06], [q * .5, -.06], [q * .9, -.04], [q * .96, -.07], [q, -.066]], { m: 'main', n: 30 })
}
const Z30 = y => (y > 1.4 ? .145 - (y - 1.4) * 1.01 : y > 1.3 ? .145 + .067 * Math.sin((1.4 - y) / .1 * PI / 2) : .212), on30 = (x, y) => [x, y, Z30(y)], U30 = unit([0, 1.01, 1]), F30 = [0, 0, 1], B30 = U30.map(x => -x)
/** The shield: two wings that lean back from a round bend, narrow below it, with a gap for the gun between two riveted rails; a flap above, a bucket with a lid in front of the layer. sight: the window of the sight stands open, a lamp box at the right (D-1). */
export function shield30(k, { sight = false } = {}) {
  const foot = sight ? [[.61, .94], [.5, .78], [.49, .77]] : [[.61, .9], [.6, .876], [.575, .865], [.53, .862], [.512, .852], [.506, .83], [.506, .775], [.49, .76]]
  const th = .012, up = (x, y, d = 0) => add(on30(x, y), U30, d), lo = (x, y, d = 0) => [x, y, .212 + d]
  for (const s of [1, -1]) {
    const P = L => L.map(([x, y]) => on30(s * x, y)), W = sight && s > 0 ? [[.255, 1.47], [.255, 1.6], [.27, 1.615], [.4, 1.615], [.415, 1.6], [.415, 1.47], [.4, 1.455], [.27, 1.455]] : null
    k.one(() => {
      cut(k, P([[.168, 1.892], [.351, 1.892], [.816, 1.756], [.829, 1.4], [.168, 1.4]]), W ? [P(W)] : [], { out: U30, th, hi: [0, 1, 2] })
      bent(k, [1.4, 1.38, 1.36, 1.34, 1.32, 1.3].map(y => [Z30(y), y]), s > 0 ? .168 : -.829, s > 0 ? .829 : -.168, th, { soft: true })
      cut(k, P([[.168, 1.3], [.829, 1.3], [.829, 1.285], [.64, 1.285], [.618, 1.275], [.61, 1.25], ...foot, [.3, .76], [.285, .775], [.285, .93], [.27, .95], [.168, .965]]), [], { out: F30, th, hi: [4] })
      for (const [x, e] of [[.829, 1], [.168, -1]]) { begin(k, 'main'); const q = (y, d) => add(on30(s * x, y), y > 1.35 ? U30 : F30, d); for (const [a, b] of [[1.4, 1.35], [1.35, 1.3]]) face(k, q(a, 0), q(b, 0), q(b, -th), q(a, -th), [s * e, 0, 0]) }
    })
    // the strip with its three rivets under the wing, the rail beside the gun
    k.at(s * .735, 1.29, .224, () => box(k, .185, .03, .014, { b: 0 })); rivets(k, [s * .665, 1.29, .231], [s * .805, 1.29, .231], 3, F30, .009)
    beam(k, up(s * .188, 1.885, .006), up(s * .188, 1.415, .006), .036, .012, { up: U30, b: 0 }); rivets(k, up(s * .188, 1.868, .012), up(s * .188, 1.43, .012), 8, U30, .0085)
    rivets(k, lo(s * .2, 1.2), lo(s * .2, 1.06), 3, F30, .0085); for (const [x, y] of [[.3, .84], [.3, .79], [.485, .79], [.485, .84]]) rivets(k, lo(s * x, y), lo(s * x, y), 1, F30, .0085)
    for (const [x, y] of [[.45, 1.84], [.66, 1.76], [.25, 1.66], [.47, 1.64], [.75, 1.66], [.7, 1.44], [.3, 1.43]]) rivets(k, up(s * x, y), up(s * x, y), 1, U30, .009)
  }
  for (const x of [-.43, -.52]) rivets(k, lo(x, 1.13), lo(x, 1.03), 3, F30, .0085)
  // between the rails: the plate with its arch over the upper cylinder, and the flap on its two hinges
  const arch = round([0, 1.6], .078, -PI / 2, PI / 2, 8); k.one(() => cut(k, [[-.17, 1.892], [.17, 1.892], [.17, 1.6], ...arch.reverse(), [-.17, 1.6]].map(([x, y]) => up(x, y, -.014)), [], { out: U30, th: .01, hi: [0] }))
  cut(k, [[-.164, 1.905], [.164, 1.905], [.164, 1.985], [.15, 1.995], [-.15, 1.995], [-.164, 1.985]].map(([x, y]) => up(x, y, .004)), [], { out: U30, th: .01, hi: [0, 2, 3, 4] }); for (const x of [-.1, .1]) { put(k, up(x, 1.897, .004), [1, 0, 0], () => ly(k, [[0, -.035], [.009, -.035], [.009, .035], [0, .035]], { n: 8 })); put(k, up(x, 1.872, .004), U30, () => box(k, .06, .008, .04, { b: 0 })) }
  if (sight) { put(k, up(.335, 1.645, .02), U30, () => { k.at(0, 0, .065, () => box(k, .17, .01, .14, { b: .003 })); for (const x of [-.05, .05]) k.at(x, .004, -.005, () => box(k, .03, .012, .04, { b: 0 })) }) } else {
    const c = up(.335, 1.535, .002); put(k, c, U30, () => { k.plate(rect(.17, .15, .028).map(([x, z]) => [x, z]), .008, { b: .003 }); for (const x of [-.06, .05]) k.at(x, .01, .085, () => box(k, .03, .01, .03, { b: 0 })); k.at(.01, .012, -.085, () => { box(k, .045, .012, .03, { m: 'metal', b: 0 }); k.at(.02, .01, 0, () => box(k, .05, .008, .012, { m: 'metal', b: 0 })) }) }); rivets(k, up(.47, 1.6), up(.47, 1.52), 3, U30, .007) }
  // right wing: the clip of the lamp, a small bracket under it, a thin plate
  put(k, up(-.55, 1.53), U30, () => { k.at(0, .01, 0, () => box(k, .12, .02, .075, { m: 'frame', b: 0 })); k.at(0, .024, .0, () => box(k, .1, .03, .035, { b: .004 })); for (const x of [-.022, .022]) k.at(x, .038, 0, () => ly(k, [[.009, 0], [0, .005]], { m: 'metal', n: 8 })); k.at(-.0, .01, -.085, () => { box(k, .075, .02, .05, { b: 0 }); k.at(0, .014, .005, () => box(k, .03, .012, .03, { m: 'ink', b: 0 })) }) }); put(k, up(-.6, 1.68, .003), U30, () => box(k, .17, .006, .065, { b: 0 }))
  if (sight) put(k, up(-.55, 1.6), U30, () => { k.at(0, .04, 0, () => box(k, .11, .08, .09, { b: .01 })); k.at(0, .083, 0, () => box(k, .12, .012, .1, { b: .003 })) })
  // the bucket: round in front, a lid with a catch
  k.at(.375, 1.0, .212, () => { const p = (e = 0) => [[-.115 - e, 0], [-.115 - e, .06 + e * .4], ...round([-.06, .06], .055 + e, -PI * .4, -.1, 4).map(([x, y]) => [x, y + .02]), ...round([.06, .06], .055 + e, .1, PI * .4, 4).map(([x, y]) => [x, y + .02]), [.115 + e, .06 + e * .4], [.115 + e, 0]]; k.loft([{ y: 0, p: p(-.008) }, { y: .012, p: p() }, { y: .305, p: p() }], { m: 'main', soft: false }); k.loft([{ y: .303, p: p(.006) }, { y: .322, p: p(.006) }, { y: .33, p: p(-.004), hi: 1 }], { m: 'main' }); k.at(.0, .285, .142, () => { box(k, .022, .055, .012, { m: 'metal', b: 0 }); k.at(0, -.03, .004, () => lx(k, [[0, -.016], [.007, -.016], [.007, .016], [0, .016]], { m: 'metal', n: 6 })) }); k.at(.07, .33, .05, () => ly(k, [[.03, 0], [.03, .02], [.024, .028], [0, .03]], { n: 14, hi: [1] })) })
  // behind: the stays to the cheeks, a tool box at the right, a case with two straps at the left
  for (const s of [1, -1]) { const a = add(up(s * .46, 1.56), B30, .02); put(k, a, B30, () => { k.at(0, .006, 0, () => box(k, .1, .012, .09, { b: .003 })); for (const x of [-.035, .035]) for (const z of [-.03, .03]) k.at(x, .012, z, () => ly(k, [[.008, 0], [0, .007]], { n: 6 })) }); k.at(...add(a, B30, .03), () => box(k, .035, .05, .04, { b: .004 })); turned(k, add(a, B30, .03), [s * .29, 1.24, -.3], [[.014, 0], [.014, .3], [.021, .31], [.021, .55], [.016, .56], [.016, 1]], { n: 10 }); beam(k, [s * .29, 1.06, -.12], [s * .36, 1.06, .2], .022, .022, { b: 0 }); k.at(s * .36, 1.06, .194, () => box(k, .07, .06, .012, { b: 0 })) }
  put(k, add(up(-.3, 1.64), B30, .05), B30, () => { box(k, .21, .08, .1, { b: .006 }); k.at(0, .042, .01, () => box(k, .22, .012, .11, { b: .003 })); k.at(.0, .05, -.045, () => box(k, .025, .01, .03, { m: 'metal', b: 0 })) })
  k.at(.47, 1.16, .145, () => { box(k, .16, .11, .1, { b: .006 }); k.at(0, .05, 0, () => box(k, .168, .026, .106, { b: .004 })); for (const x of [-.045, .045]) k.at(x, -.005, -.054, () => box(k, .018, .1, .006, { m: 'trim', b: 0 })) })
}
/** The axle with its two cross springs and drums, the bar in front that locks them with its lever and toothed quadrant at the right, the hanging arm that holds the gun on the road, the body that the trails turn on. */
export function axle30(k) {
  const S = .54
  beam(k, [-S - .04, .605, 0], [S + .04, .605, 0], .1, .085, { b: .01 }); k.mirror(() => k.at(0, .605, 0, () => lx(k, [[0, S - .02], [.2, S - .02], [.215, S], [.215, S + .1], [.2, S + .115], [.1, S + .12], [.08, S + .17], [0, S + .17]], { m: 'main', n: 32, hi: [1, 3] })))
  // springs: six leaves above, four below, hung on shackles
  const leaf = (y, n, half, e, z) => k.one(() => { for (let i = 0; i < n; i++) k.at(0, y + e * i * .012, z, () => brick(k, half * 2 * (1 - i * .13), .0105, .06, { m: 'main' })) })
  for (const z of [.1, -.1]) { leaf(.655, 5, .55, 1, z); leaf(.5, 5, .47, -1, z); k.mirror(() => { for (const x of [.33]) k.at(x, .485, z, () => { box(k, .05, .07, .075, { b: .004 }); k.at(0, -.04, 0, () => ly(k, [[.011, -.014], [.011, 0], [0, 0]], { n: 6, m: 'metal' })) }); for (const e of [.03, -.03]) beam(k, [.5, .67, z + e], [.455, .5, z + e], .03, .012, { up: [0, 0, 1], b: 0 }); for (const [x, y] of [[.5, .67], [.455, .5]]) k.at(x, y, z, () => lz(k, [[0, -.05], [.017, -.05], [.017, .05], [0, .05]], { n: 8, m: 'metal' })) }) }
  // the body: a cast box with ribs, its lid with the turning bolt
  k.at(0, 0, -.1, () => { k.at(0, .6, 0, () => k.loft([{ y: -.13, p: rect(.28, .36, .04) }, { y: -.1, p: rect(.34, .44, .05) }, { y: .1, p: rect(.4, .54, .05) }, { y: .17, p: rect(.4, .54, .05), hi: 1 }], { m: 'main' })); for (const x of [-.16, -.06, .06, .16]) k.at(x, .62, .275, () => box(k, .016, .24, .03, { b: 0 })) }); k.at(0, .735, .0, () => box(k, .5, .1, .34, { b: .02 }))
  for (const x of [-.17, .17]) k.at(x, .735, .165, () => lz(k, [[0, 0], [.05, 0], [.05, .03], [.04, .038], [0, .038]], { n: 16, hi: [2] })); k.at(0, .79, .15, () => box(k, .12, .14, .1, { b: .015 }))
  // the lock of the springs
  turned(k, [-.63, .63, .27], [.63, .63, .27], [[0, 0], [.026, 0], [.026, .035], [.017, .04], [.017, .2], [.025, .205], [.025, .225], [.017, .23], [.017, .77], [.025, .775], [.025, .795], [.017, .8], [.017, .96], [.026, .965], [.026, 1], [0, 1]], { n: 12 }); k.mirror(s => { beam(k, [.4, .63, .26], [.4, .64, .13], .03, .05, { b: .004 }); beam(k, [.585, .63, .27], [.585, .6, .05], .025, .05, { b: .004 }) })
  k.at(-.565, .63, .235, () => { flank(k, 0, [[-.13, 0], ...round([0, 0], .14, -PI / 2, PI / 2 - .4, 10), [.05, -.02], [-.1, -.03]], .014, { b: 0 }); k.one(() => { for (let i = 0; i < 9; i++) { const a = -1.3 + i * .22; k.at(0, Math.cos(a) * .143, Math.sin(a) * .143, () => brick(k, .014, .014, .016), [a, 0, 0]) } }) }); beam(k, [-.59, .63, .27], [-.635, .97, .3], .02, .03, { b: .003 }); k.at(-.635, .965, .3, () => ly(k, [[0, -.02], [.011, -.018], [.014, .06], [0, .066]], { n: 8, m: 'metal' })); beam(k, [-.6, .76, .285], [-.58, .8, .17], .012, .02, { b: 0 })
  pipe(k, [[-.62, .88, .31], [-.66, .74, .32], [-.64, .62, .31], [-.6, .6, .3]], .006, 'metal', 5)
  // the arm for the road
  for (const x of [-.035, .035]) beam(k, [x, .86, .2], [x, .68, .245], .016, .06, { b: 0 }); k.at(0, .86, .2, () => lx(k, [[0, -.06], [.02, -.06], [.02, .06], [0, .06]], { n: 10, m: 'metal' })); k.at(0, .52, .262, () => { box(k, .095, .34, .045, { b: .006 }); k.at(0, -.04, .026, () => box(k, .05, .2, .012, { b: .003 })) }, [-.05, 0, 0]); k.at(0, .7, .255, () => box(k, .07, .05, .07, { b: .008 }))
}
/** One leg of the trail, the left one (mirror it; s = -1 is the right one). welded: the smooth legs of the last guns, else rows of rivets. It gets low to the end, with a cast shoe, a fixed spade in the ground, a second spade folded forward on its arms, and a lifting bar that stands out. */
export function leg30(k, s, { welded = false, open = .47 } = {}) {
  const top = z => .926 + z * .122, low = z => .575 + z * .096, w = .186, h = w / 2, E = -3.34
  k.at(.335, 0, -.33, () => {
    ly(k, [[0, .5], [.052, .5], [.052, .53], [.034, .535], [.034, .93], [.05, .935], [.05, .965], [.03, .985], [0, .985]], { n: 16, hi: [6] })
    flank(k, 0, [[-.01, low(0) + .02], [-.01, top(0)], [E, top(E)], [E, low(E)], [-.25, low(-.25)]], w, { b: .005 })
    // doubled at the front: a cap over the top with a round end, a cheek on each side
    k.at(0, top(-.2) + .004, -.2, () => k.plate([[-h - .004, .2], [h + .004, .2], [h + .004, -.16], [h * .6, -.25], [0, -.275], [-h * .6, -.25], [-h - .004, -.16]], .008, { b: 0 }), [-.122, 0, 0])
    k.one(() => { for (const x of [-.066, -.024, .024, .066]) for (let i = 0; i < 5; i++) { const z = -.06 - i * .075 - (Math.abs(x) < .05 ? .02 : 0); k.at(x, top(z) + .013, z, () => ly(k, [[.011, 0], [0, .008]], { n: 5 })) } })
    for (const e of [1, -1]) { flank(k, e * (h + .003), [[-.01, low(0) + .03], [-.01, top(0) - .01], [-.2, top(-.2) - .01], [-.3, top(-.3) - .06], [-.33, top(-.3) - .15], [-.3, low(-.3) + .03], [-.2, low(-.2) + .01]], .008, { b: 0 }); for (const [z, n] of [[-.05, 5], [-.17, 5], [-.26, 3]]) rivets(k, [e * (h + .007), top(z) - .05 - (n < 4 ? .04 : 0), z], [e * (h + .007), low(z) + .06 + (n < 4 ? .03 : 0), z], n, [e, 0, 0], .0105) }
    if (welded) for (const e of [1, -1]) for (const [f, d] of [[top, .002], [low, -.002]]) beam(k, [e * (h - .006), f(-.5) + d, -.5], [e * (h - .006), f(E) + d, E], .02, .01, { b: 0 })
    else for (const e of [1, -1]) {
      rivets(k, [e * .068, top(-.5), -.5], [e * .068, top(E + .05), E + .05], 27, [0, 1, 0], .009); rivets(k, [e * h, top(-.4) - .028, -.4], [e * h, top(E + .05) - .028, E + .05], 28, [e, 0, 0], .009); rivets(k, [e * h, low(-.4) + .028, -.4], [e * h, low(E + .05) + .028, E + .05], 28, [e, 0, 0], .009); rivets(k, [e * h, top(-2.55) - .07, -2.55], [e * h, low(-2.55) + .07, -2.55], 3, [e, 0, 0], .009)
    }
    // clips on top and outside, a step, the box for small parts on the inner side of the right leg
    const clip = (z, x = .0) => k.at(x, top(z), z, () => { k.at(0, .004, 0, () => box(k, .06, .008, .07, { b: 0 })); for (const e of [1, -1]) k.at(e * .014, .03, 0, () => box(k, .007, .05, .026, { b: 0 })) })
    for (const z of [-.85, -1.5, -2.9]) clip(z, .01)
    for (const z of [-.75, -1.35, -1.95]) k.at(h + .008, (top(z) + low(z)) / 2, z, () => { box(k, .014, .17, .035, { b: 0 }); k.at(.018, .05, 0, () => box(k, .03, .02, .045, { b: .003 })); k.at(.02, -.045, 0, () => box(k, .034, .012, .04, { b: 0 })); k.at(.036, -.02, 0, () => box(k, .008, .06, .016, { m: 'metal', b: 0 })) })
    if (s < 0) k.at(-h - .055, top(-1.75) - .05, -1.75, () => { box(k, .1, .11, .36, { b: .006 }); k.at(.002, .058, 0, () => box(k, .11, .016, .375, { b: .004 })); for (const z of [-.1, .1]) k.at(-.054, .03, z, () => box(k, .01, .05, .02, { m: 'metal', b: 0 })) }, [-.122, 0, 0])
    else { k.at(h + .012, low(-1.65) + .05, -1.65, () => box(k, .03, .045, .1, { b: .004 })) }
    // the shoe: a cast nose on a curved sole with a hand rail at each side
    flank(k, 0, [[E + .04, top(E) + .006], [E - .1, top(E) - .01], [E - .24, .41], [E - .36, .33], [E - .39, .24], [E - .36, .18], [E - .12, .12], [E + .04, low(E) - .02]], w + .02, { b: .012 }); for (const e of [1, -1]) { k.at(e * (h + .01), .375, E - .08, () => flank(k, 0, [...round([-.045, 0], .055, -PI, 0, 6), ...round([.045, 0], .055, 0, PI, 6)], .016, { b: .004 })); rivets(k, [e * (h + .006), top(E) - .03, E + .02], [e * (h + .006), low(E) + .02, E + .02], 4, [e, 0, 0], .009) }
    k.loft([{ y: -.012, p: [[-.06, -.2], [.06, -.2], [.14, -.12], [.18, .02], [.15, .2], [-.15, .2], [-.18, .02], [-.14, -.12]] }, { y: .012, p: [[-.07, -.21], [.07, -.21], [.155, -.125], [.195, .02], [.165, .21], [-.165, .21], [-.195, .02], [-.155, -.125]], hi: 1 }].map(r => ({ ...r, y: r.y + .165, p: r.p.map(([x, z]) => [x, z + E - .2]) })), { m: 'main' })
    for (const e of [1, -1]) pipe(k, [[e * .155, .17, E - .06], [e * .17, .225, E - .09], [e * .165, .245, E - .2], [e * .12, .25, E - .32], [e * .08, .19, E - .37]], .011, 'main', 6)
    // the fixed spade goes into the ground
    k.at(0, .08, E - .1, () => k.at(0, 0, 0, () => box(k, .5, .2, .014, { b: .003 }), [.3, 0, 0])); for (const e of [1, -1]) flank(k, e * .07, [[E + .02, .21], [E - .2, .17], [E - .12, .02], [E - .07, .02]], .014, { b: 0 })
    // the folded one: two arms from the pivot, a plate across
    k.at(0, .385, E + .09, () => { lx(k, [[0, -h - .05], [.03, -h - .05], [.055, -h - .035], [.055, h + .035], [.03, h + .05], [0, h + .05]], { n: 20, hi: [1, 4] }); k.one(() => { for (const e of [1, -1]) for (let i = 0; i < 3; i++) put(k, [e * (h + .05), Math.cos(i * 2.1) * .016, Math.sin(i * 2.1) * .016], [e, 0, 0], () => ly(k, [[.007, 0], [0, .0008]], { n: 6, m: 'ink' })) }) })
    for (const e of [1, -1]) { beam(k, [e * (h + .026), .395, E + .12], [e * (h + .05), .235, E + .5], .022, .05, { b: .004 }); beam(k, [e * (h + .026), .36, E + .1], [e * (h + .05), .16, E + .46], .016, .03, { b: 0 }); beam(k, [e * (h + .05), .245, E + .48], [e * (h + .05), .13, E + .78], .02, .03, { b: 0 }) }
    k.at(0, .115, E + .62, () => k.plate([[-.2, -.15], [.2, -.15], [.2, .12], [.15, .17], [-.15, .17], [-.2, .12]], .014, { b: .003 }), [.3, 0, 0])
    // the lifting bar in its socket
    turned(k, [.02, top(E) - .05, E - .1], [.1, top(E) + .05, E - .14], [[.04, 0], [.036, .8], [.03, 1], [0, 1]], { n: 12 }); stick(k, [[.03, top(E) - .03, E - .11], [.22, top(E) + .2, E - .2], [.36, top(E) + .37, E - .27], [.44, top(E) + .42, E - .3], [.64, top(E) + .4, E - .36]], .018, 'main', 8)
    if (s > 0) { k.at(-h - .02, .33, E - .26, () => { box(k, .05, .09, .08, { b: .01 }); pipe(k, [[-.02, .01, 0], [-.11, .0, -.01], [-.24, -.02, -.02]], .0125, 'metal', 6); k.at(-.06, .005, -.005, () => lx(k, [[0, -.045], [.021, -.045], [.021, .035], [0, .035]], { n: 8 })); stick(k, [[-.24, .06, -.01], [-.24, -.12, -.03]], .009, 'metal', 6) }) } else { k.at(-h - .02, .33, E - .24, () => { box(k, .05, .1, .09, { b: .012 }); k.at(-.03, .0, -.03, () => lx(k, [[0, -.02], [.032, -.02], [.032, .02], [0, .02]], { n: 12 })) }) }
  }, [0, -open, 0])
}
/** What turns on the body: two ribbed cheeks with the trunnions, two spring cylinders low in front, the toothed arc, the hand wheels and the sight of the layer. */
export function saddle30(k) {
  k.at(0, 0, -.13, () => ly(k, [[.235, 0], [.235, .035], [.21, .05], [0, .05]].map(([r, y]) => [r, y + .786]), { n: 26, hi: [1] })); k.at(0, .86, -.17, () => box(k, .5, .05, .46, { b: .012 }))
  k.mirror(() => {
    flank(k, .235, [[-.43, .84], [-.44, .93], [-.425, 1.14], [-.425, 1.31], ...round([-.345, 1.315], .08, -PI / 2, PI / 2, 8).map(([z, y]) => [z, y]), [-.255, 1.2], [-.16, 1.03], [.04, .9], [.08, .84]], .034, { b: .008 })
    const e = [[-.25, 1.2], [-.155, 1.03], [.05, .9]]; for (let i = 0; i < 2; i++) beam(k, [.245, e[i][1], e[i][0]], [.245, e[i + 1][1], e[i + 1][0]], .075, .016, { up: [0, 1, .7], b: 0 }); beam(k, [.262, .86, -.34], [.262, 1.24, -.345], .026, .05, { b: .004 }); k.at(.235, 1.31, -.345, () => lx(k, [[.062, -.01], [.062, .03], [.05, .036], [.03, .036], [.03, .046], [0, .046]], { n: 22, hi: [1] }))
    // the spring cylinder that carries the weight of the tube
    turned(k, [.205, .865, .215], [.2, 1.2, -.05], [[0, -.02], [.05, -.02], [.062, 0], [.068, .01], [.068, .2], [.073, .205], [.073, .27], [.068, .275], [.068, .5], [.055, .53], [.032, .54], [.032, 1], [0, 1]], { n: 20, hi: [2, 6] }); put(k, [.205, .857, .222], sub([.205, .865, .215], [.2, 1.2, -.05]), () => { ly(k, [[.03, 0], [.03, .003], [0, .003]], { m: 'ink', n: 14 }); ly(k, [[.018, 0], [.018, .012], [0, .014]], { m: 'metal', n: 6 }) })
  })
  // behind, low at the right: the toothed arc that the gun turns along
  k.at(0, .872, -.12, () => { k.one(() => { begin(k, 'frame'); const A = i => PI + .15 + i * .075, p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; for (let i = 0; i < 12; i++) { const a = A(i), b = A(i + .5), c = A(i + 1); for (const [u, v, R] of [[a, b, .415], [b, c, .39]]) { face(k, p(u, .33, .022), p(v, .33, .022), p(v, R, .022), p(u, R, .022), [0, 1, 0]); face(k, p(u, R, .022), p(v, R, .022), p(v, R, -.022), p(u, R, -.022), [Math.sin(u), 0, Math.cos(u)]); face(k, p(u, .33, -.022), p(v, .33, -.022), p(v, R, -.022), p(u, R, -.022), [0, -1, 0]) } for (const [t, e] of [[a, -1], [b, 1]]) face(k, p(t, .39, .022), p(t, .415, .022), p(t, .415, -.022), p(t, .39, -.022), [Math.cos(t) * e, 0, -Math.sin(t) * e]) } }) })
  // right: the wheel that lifts, its case and the shaft to the arc under the cradle
  k.at(-.4, 1.19, -.31, () => diskWheel(k, .145, 4, { g: -2.0, from: PI / 4 }), [0, PI / 2, 0]); turned(k, [-.38, 1.19, -.31], [-.25, 1.19, -.31], [[.02, 0], [.02, .3], [.045, .32], [.045, 1]], { n: 14 }); turned(k, [-.3, 1.15, -.28], [-.285, .93, -.13], [[0, 0], [.05, 0], [.056, .1], [.056, .5], [.044, .55], [.044, .9], [.05, .92], [.05, 1], [0, 1]], { n: 16, hi: [1] }); k.at(-.29, 1.17, -.3, () => box(k, .09, .1, .1, { b: .015 }))
  // left: the wheel that turns the gun, looking back
  k.at(.374, .97, -.64, () => diskWheel(k, .105, 4, { g: 2.2, from: PI / 4 })); turned(k, [.374, .97, -.62], [.34, .96, -.3], [[.017, 0], [.017, .25], [.03, .27], [.036, .35], [.036, .6], [.05, .62], [.05, 1], [0, 1]], { n: 14 }); k.at(.31, .94, -.3, () => box(k, .14, .14, .14, { b: .02 }))
  // the sight: a silver dial at the side, a drum behind, a level below, the panorama on top
  beam(k, [.24, 1.29, -.36], [.4, 1.3, -.38], .07, .06, { b: .01 }); k.at(.38, 1.31, -.39, () => { box(k, .07, .11, .16, { m: 'frame', b: .012 }); k.at(.03, 0, .03, () => { lx(k, [[.07, 0], [.07, .035], [.064, .042], [.056, .042], [.054, .036], [.03, .036], [.03, .05], [0, .052]], { m: 'metal', n: 26, hi: [1] }); lx(k, [[.0535, .0365], [.0305, .0365]], { m: 'ink', n: 20 }) }); k.at(.01, .0, -.08, () => lz(k, [[0, -.045], [.012, -.045], [.012, -.03], [.045, -.028], [.048, -.02], [.048, -.004], [.03, 0]], { m: 'frame', n: 18, hi: [3] })) })
  k.at(.37, 1.36, -.46, () => { k.at(0, -.01, .02, () => box(k, .05, .05, .08, { m: 'metal', b: .008 })); ly(k, [[.026, -.02], [.026, .02], [.018, .024], [.018, .07], [.024, .074], [.024, .1], [.02, .104], [.02, .135], [.036, .137], [.036, .165], [.03, .172], [0, .174]], { m: 'metal', n: 14, hi: [3, 8] }); k.at(0, .152, .034, () => box(k, .036, .034, .02, { m: 'metal', b: .003 })); k.at(0, .152, .045, () => lz(k, [[.012, 0], [0, .001]], { m: 'glass', n: 10 })); k.at(0, .05, -.045, () => lz(k, [[0, -.05], [.017, -.05], [.017, -.04], [.01, -.036], [.01, .03]], { m: 'metal', n: 10 })) })
  k.at(.37, 1.21, -.46, () => { ly(k, [[0, -.05], [.022, -.048], [.026, -.03], [.026, .02], [.034, .024], [.034, .05], [0, .052]], { m: 'frame', n: 14, hi: [4] }); beam(k, [0, .05, .0], [0, .1, .05], .03, .03, { m: 'frame', b: 0 }) }); k.at(.37, 1.2, -.36, () => lz(k, [[0, -.07], [.014, -.07], [.02, -.05], [.02, .05], [0, .052]], { m: 'frame', n: 10 }))
}

/** The bore lies this far over the trunnions. */
const RAIL = .035
// ================================================================ the 122 mm howitzer M-30
/** The tube of the M-30 with its breech: it runs back at a shot. The bore is y = 0, the trunnions z = 0. */
function tube30(k) {
  gunTube(k, [[-.3, .118], [1.06, .118], [1.065, .1], [1.24, .1], [1.25, .094], [1.55, .0885], [2.32, .078]], { bore: .061, n: 28 })
  // the breech: a block with slanting upper edges, the plate with its table at the left, the dark carrier of the screw with its white-gripped lever
  bar(k, [[-.135, -.13], [-.11, -.17], [.11, -.17], [.135, -.13], [.135, .135], [.075, .205], [-.075, .205], [-.135, .135]], -.405, .035, { b: .012 }); bar(k, [[-.125, -.0], [.125, -.0], [.125, .125], [.068, .19], [-.068, .19], [-.125, .125]], -.435, -.4, { b: .01 })
  k.at(.1365, .035, -.17, () => { box(k, .003, .16, .19, { m: 'metal', b: 0 }); k.at(.0022, -.012, 0, () => brick(k, .002, .11, .165, { m: 'panel' })) })
  k.at(0, -.08, -.455, () => { box(k, .235, .135, .1, { m: 'panel', b: .012 }); k.at(0, .01, -.054, () => box(k, .2, .05, .016, { m: 'panel', b: .004 })); k.at(.0, -.045, -.052, () => box(k, .07, .012, .02, { m: 'ink', b: 0 })) }); lz(k, [[0, -.53], [.05, -.53], [.065, -.518], [.07, -.5]], { m: 'panel', n: 20, hi: [1] })
  k.at(-.125, -.075, -.45, () => ly(k, [[0, -.085], [.02, -.085], [.02, .085], [0, .085]], { m: 'metal', n: 10 })); k.at(.1, -.07, -.515, () => { box(k, .04, .05, .035, { m: 'metal', b: .006 }); pipe(k, [[0, -.05, 0], [0, .03, 0], [.005, .1, -.005]], .013, 'metal', 8); k.at(.005, .09, -.005, () => ly(k, [[.014, 0], [.019, .02], [.019, .075], [.012, .1], [0, .104]], { m: 'accent', n: 12 })) }); k.at(.02, .14, -.437, () => box(k, .05, .03, .012, { m: 'metal', b: 0 }))
  return 2.32
}
/** What both guns have below and behind: the trunnions, the riveted trough with the brake in it (z1 its front), the stand of the upper cylinder behind the shield, the arm for the road, the toothed arc. The bore is y = 0. */
export function under30(k, z1) {
  for (const s of [1, -1]) { k.at(0, -RAIL, 0, () => lx(k, [[0, s > 0 ? .1 : -.262], [.05, s > 0 ? .1 : -.262], [.05, s > 0 ? .262 : -.1], [0, s > 0 ? .262 : -.1]], { n: 20, m: 'metal' })); flank(k, s * .15, [[-.16, -.13], [-.15, .07], [-.05, .14], [.12, .11], [.3, .0], [.3, -.13]], .035, { b: .006 }) }
  const U = (w, a, b) => [[-w, a], [-w, b + .07], [-w * .9, b + .035], [-w * .62, b + .01], [0, b], [w * .62, b + .01], [w * .9, b + .035], [w, b + .07], [w, a]]; bar(k, U(.098, -.12, -.308), -.32, z1 - .02, { b: .006 }); k.at(0, 0, z1 - .025, () => bar(k, U(.09, -.13, -.303), 0, .03, { b: .01 })); for (const e of [1, -1]) rivets(k, [e * .098, -.145, -.1], [e * .098, -.145, z1 - .45], 12, [e, 0, 0], .0085)
  k.at(0, -.226, z1, () => { lz(k, [[.045, 0], [.045, .03], [.036, .038], [.036, .05], [0, .05]], { n: 20, hi: [1] }); lz(k, [[.026, .05], [.026, .078], [.014, .08], [.014, .1], [0, .1]], { n: 6, m: 'metal' }) }); for (const s of [1, -1]) { nut(k, [s * .065, -.17, z1 + .005], [0, 0, 1], .011); k.at(s * .05, -.12, z1 - .05, () => box(k, .04, .03, .06, { b: .005 })) }
  // the stand of the upper cylinder, with two rods between its clamps
  for (const z of [-.1, .2]) { bar(k, [[-.075, .1], [.075, .1], [.075, .225], [.05, .267], [-.05, .267], [-.075, .225]], z - .025, z + .025, { b: .006 }); for (const s of [1, -1]) nut(k, [s * .055, .255, z], [0, 1, 0], .012, 'metal') } for (const s of [1, -1]) beam(k, [s * .055, .267, -.1], [s * .055, .267, .2], .014, .014, { b: 0 })
  // the arm for the road: a cast triangle with windows
  const q = y => .088 + (y + .29) * .24; for (const s of [1, -1]) cut(k, [[.32, -.29], [.58, -.29], [.58, -.33], [.5, -.47], [.44, -.47]].map(([z, y]) => [s * q(y), y, z]), [[[.4, -.325], [.52, -.325], [.475, -.42], [.455, -.42]].map(([z, y]) => [s * q(y), y, z])], { th: .014, out: [s, 0, 0] })
  cut(k, [[-.095, -.3, .582], [.095, -.3, .582], [.05, -.465, .497], [-.05, -.465, .497]], [[[-.04, -.345, .5588], [.04, -.345, .5588], [.022, -.42, .5202], [-.022, -.42, .5202]]], { th: .014, out: [0, -.3, 1] }); k.at(0, -.465, .47, () => lx(k, [[0, -.07], [.022, -.07], [.022, .07], [0, .07]], { n: 12, m: 'metal' })); k.at(0, -.3, .45, () => box(k, .18, .016, .26, { b: 0 })); for (let i = 0; i < 3; i++) k.at(0, -.47 + i * .016, .505 + i * .006, () => box(k, .075, .006, .02, { b: 0 }))
  // the toothed arc under the cradle
  k.at(0, -RAIL, 0, () => k.one(() => { const R = .36, a0 = PI * .62, N = 15, p = (a, r, x) => [x, Math.cos(a) * r, Math.sin(a) * r]; begin(k, 'frame'); for (let i = 0; i < N; i++) { const a = a0 + i * .052, b = a + .026, c = a + .052; for (const [u, v, q] of [[a, b, R], [b, c, R - .022]]) { for (const e of [1, -1]) face(k, p(u, .2, e * .022), p(v, .2, e * .022), p(v, q, e * .022), p(u, q, e * .022), [e, 0, 0]); face(k, p(u, q, -.022), p(v, q, -.022), p(v, q, .022), p(u, q, .022), [0, Math.cos(u), Math.sin(u)]) } } }))
}
/** All that stays on the M-30: the ring round the tube with its two cylinders and the sleeve behind it. */
function cradle30(k) {
  under30(k, 1.45); lz(k, [[.13, -.1], [.15, -.095], [.15, .26], [.147, .3], [.147, 1.02], [.135, 1.07], [.12, 1.072]], { n: 32, hi: [4] }); for (const s of [1, -1]) k.at(s * .146, -.03, .66, () => box(k, .03, .035, .78, { b: .005 }))
  // the ring: a block on top, a strong band round the tube, a wide foot riveted to the trough
  lz(k, [[.12, 1.08], [.135, 1.085], [.135, 1.22], [.12, 1.225], [.1, 1.225]], { n: 28, hi: [1, 3] }); bar(k, [[-.086, .12], [.086, .12], [.086, .235], [.07, .267], [-.07, .267], [-.086, .235]], 1.08, 1.225, { b: .01 }); for (const s of [1, -1]) { k.at(s * .084, .235, 1.15, () => box(k, .034, .05, .13, { b: .006 })); for (const z of [1.11, 1.19]) nut(k, [s * .084, .26, z], [0, 1, 0], .015, 'metal') } k.at(0, .272, 1.15, () => box(k, .1, .014, .12, { b: 0 }))
  for (const s of [1, -1]) { flank(k, s * .118, [[1.08, .12], [1.225, .12], [1.225, -.06], [1.26, -.14], [1.3, -.17], [1.3, -.235], [1.27, -.25], [1.0, -.25], [.97, -.235], [.97, -.17], [1.03, -.14], [1.08, -.06]], .034, { b: .006 }); const X = s * .1355; for (const [z, y] of [[1.0, -.2], [1.06, -.17], [1.06, -.225], [1.2, -.17], [1.2, -.225], [1.26, -.2], [1.15, -.05], [1.15, 0]]) rivets(k, [X, y, z], [X, y, z], 1, [s, 0, 0], .0105); k.at(s * .136, .075, 1.15, () => { box(k, .03, .06, .08, { b: .006 }); nut(k, [s * .015, 0, 0], [s, 0, 0], .016, 'metal') }) }
  // the upper cylinder, back into its cast stand behind the shield
  k.at(0, .21, 0, () => { lz(k, [[0, -.2], [.048, -.2], [.053, -.19], [.053, 1.09]], { n: 24, hi: [1] }); lz(k, [[.055, 1.22], [.052, 1.245], [.03, 1.25], [.03, 1.27], [0, 1.27]], { n: 18, hi: [1] }); lz(k, [[.024, 1.268], [.024, 1.3], [.012, 1.302], [.012, 1.337], [0, 1.337]], { n: 6, m: 'metal' }); lz(k, [[.058, 1.05], [.062, 1.055], [.062, 1.082]], { n: 24 }); lz(k, [[0, -.235], [.03, -.235], [.03, -.198]], { n: 6, m: 'metal' }) })
}

// ================================================================ the 152 mm howitzer D-1
/** The tube of the D-1 with its square-shouldered brake and the long breech: it runs back at a shot. The bore is y = 0, the trunnions z = 0. */
function tubeD1(k) {
  gunTube(k, [[-.3, .125], [1.22, .125], [1.225, .108], [1.56, .108], [2.4, .102], [2.87, .1]], { bore: .0765, n: 28 })
  // the brake: a round collar that turns into a body with flat sides, two windows in each side right through it, a flat front with a round hole
  const O = (w, h, c, d = c) => [[-w, -h + d], [-w + c, -h], [w - c, -h], [w, -h + d], [w, h - d], [w - c, h], [-w + c, h], [-w, h - d]], R = (r, n = 24) => Array.from({ length: n }, (_, i) => [Math.sin((i + .5) / n * PI * 2) * r, Math.cos((i + .5) / n * PI * 2) * r])
  lz(k, [[.1, 2.855], [.113, 2.86], [.116, 2.868], [.116, 3.0]], { n: 32, hi: [1] }); k.at(0, 0, 2.99, () => k.loft([.0, .1].map(t => ({ y: t, p: R(1, 32).map(([x, y]) => { if (!t) return [x * .116, -y * .116]; const a = Math.max(Math.abs(x) / .12, Math.abs(y) / .124, (Math.abs(x) + Math.abs(y)) / .2); return [x / a, -y / a] }) })), { m: 'main', soft: true, low: false }), [PI / 2, 0, 0]); for (const s of [1, -1]) put(k, [0, s * .115, 2.95], [0, s, 0], () => { ly(k, [[.018, 0], [.018, .008], [0, .009]], { n: 12 }); ly(k, [[.01, .008], [.01, .022], [0, .023]], { n: 6, m: 'metal' }) })
  const wide = z => lerp(.12, .127, (z - 3.09) / .41), win = (a, b, h) => [[a, -h + .018], [a + .018, -h], [b - .018, -h], [b, -h + .018], [b, h - .018], [b - .018, h], [a + .018, h], [a, h - .018]]
  for (const s of [1, -1]) cut(k, [[3.08, -.08], [3.5, -.083], [3.5, .083], [3.08, .08]].map(([z, y]) => [s * wide(z), y, z]), [win(3.1, 3.19, .058), win(3.29, 3.44, .062)].map(L => L.map(([z, y]) => [s * wide(z), y, z])), { th: .03, out: [s, 0, 0] })
  for (const s of [1, -1]) k.at(0, 0, 3.08, () => k.loft([[0, 1], [.42, 1.045]].map(([y, q]) => ({ y, p: [[-.12, .08], [-.08, .124], [.08, .124], [.12, .08], [.09, .08], [.06, .096], [-.06, .096], [-.09, .08]].map(([x, v]) => [x * q * (s > 0 ? 1 : -1), -v * s * q]) })), { m: 'main' }), [PI / 2, 0, 0])
  for (const [z, th, w, h] of [[3.504, .06, .1265, .1295], [3.285, .09, .112, .116]]) cut(k, O(w, h, .042, .046).map(([x, y]) => [x, y, z]), [R(.088, 18).map(([x, y]) => [x, y, z])], { th });
  // the breech: a long block, a belly with slanting ends, the carrier across its back with the lever at the left
  bar(k, [[-.17, -.19], [-.15, -.21], [.15, -.21], [.17, -.19], [.17, .17], [.125, .215], [-.125, .215], [-.17, .17]], -.6, .02, { b: .012 }); flank(k, 0, [[-.58, -.2], [-.46, -.315], [-.16, -.315], [.0, -.2]], .29, { b: .012 }); bar(k, [[-.155, .03], [.155, .03], [.155, .155], [.115, .195], [-.115, .195], [-.155, .155]], -.64, -.59, { b: .01 })
  k.at(0, -.06, -.645, () => { box(k, .35, .15, .11, { b: .014 }); k.at(.0, .03, -.06, () => box(k, .3, .045, .03, { m: 'frame', b: .005 })) }); lz(k, [[0, -.722], [.05, -.72], [.06, -.71], [.062, -.69]], { n: 20, hi: [1] }); k.at(0, -.13, -.655, () => lz(k, [[0, -.035], [.1, -.035], [.11, -.025], [.11, .03]], { n: 22, hi: [1] })); pipe(k, [[-.06, -.11, -.69], [-.055, -.135, -.75], [.055, -.135, -.75], [.06, -.11, -.69]], .011, 'main', 6)
  k.at(-.165, -.06, -.64, () => ly(k, [[0, -.1], [.026, -.1], [.026, .1], [0, .1]], { m: 'metal', n: 12 })); k.at(.135, -.05, -.715, () => { box(k, .05, .06, .04, { b: .007 }); pipe(k, [[0, -.03, 0], [0, .05, -.01], [0, .1, -.02]], .013, 'metal', 8); k.at(0, .095, -.02, () => ly(k, [[.014, 0], [.019, .02], [.019, .07], [.012, .095], [0, .1]], { m: 'accent', n: 12 })) }); k.at(0, .11, -.643, () => box(k, .16, .012, .012, { m: 'ink', b: 0 })); for (const e of [1, -1]) k.at(e * .1715, .02, -.3, () => { brick(k, .003, .3, .006, { m: 'ink' }) })
  k.at(.1725, .06, -.15, () => { box(k, .003, .13, .17, { m: 'metal', b: 0 }); k.at(.0022, -.01, 0, () => brick(k, .002, .085, .145, { m: 'panel' })) })
  return 3.5
}
/** All that stays on the D-1: two ribs round the tube that hold both cylinders under bolted caps, and the longer sleeve with its slanting front. */
function cradleD1(k) {
  under30(k, 1.6); lz(k, [[.13, -.1], [.155, -.095], [.155, .26], [.15, .3], [.15, 1.14], [.128, 1.235], [.11, 1.24]], { n: 32, hi: [4] }); for (const s of [1, -1]) k.at(s * .149, -.03, .7, () => box(k, .03, .05, .86, { b: .006 }))
  lz(k, [[.11, 1.36], [.124, 1.365], [.124, 1.555], [.11, 1.56]], { n: 28 }); const H = [[.088, .2], [.083, .145], [.12, .08], [.138, .02], [.138, -.03], [.125, -.09], [.112, -.14], [.114, -.215]]
  for (const z of [1.385, 1.535]) { bar(k, [[-.07, .2], [.07, .2], ...H, ...H.slice().reverse().map(([x, y]) => [-x, y])].filter((_, i) => i !== 0 && i !== 1), z - .02, z + .02, { b: .006 }); bar(k, [[-.09, .2], [.09, .2], [.09, .225], [.055, .265], [.03, .28], [-.03, .28], [-.055, .265], [-.09, .225]], z - .022, z + .022, { b: .006 }); for (const s of [1, -1]) { k.at(s * .078, .245, z, () => box(k, .03, .05, .04, { b: .004 })); nut(k, [s * .078, .268, z], [0, 1, 0], .0145, 'metal') } } k.at(0, .284, 1.46, () => box(k, .075, .01, .19, { b: 0 }))
  for (const s of [1, -1]) { flank(k, s * .108, [[1.3, -.15], [1.34, -.125], [1.58, -.125], [1.62, -.15], [1.62, -.215], [1.57, -.24], [1.35, -.24], [1.3, -.215]], .028, { b: .005 }); for (const [z, y] of [[1.335, -.17], [1.38, -.21], [1.42, -.155], [1.5, -.155], [1.54, -.21], [1.585, -.17]]) rivets(k, [s * .122, y, z], [s * .122, y, z], 1, [s, 0, 0], .0105) }
  // the upper cylinder in steps, a cone towards the shield
  k.at(0, .205, 0, () => { lz(k, [[0, -.2], [.05, -.2], [.054, -.19], [.054, .5], [.064, .6], [.064, 1.36]], { n: 24, hi: [1] }); lz(k, [[.064, 1.35], [.064, 1.565], [.07, 1.57], [.07, 1.6], [.064, 1.608], [.05, 1.61], [.05, 1.645], [.046, 1.65], [0, 1.65]], { n: 24, hi: [3, 6] }); lz(k, [[.03, 1.648], [.03, 1.675], [.016, 1.677], [.016, 1.7], [0, 1.7]], { n: 6, m: 'metal' }); lz(k, [[0, -.235], [.03, -.235], [.03, -.198]], { n: 6, m: 'metal' }) })
}

/** One gun on the shared carriage. late: the D-1 with its later tyres, smooth legs and open sight window. */
function howitzer(cradle, tube, up, { late = false } = {}) {
  return {
    family: 'su-m-30', real: true, paint: GREEN,
    build(rig) {
      const [Y, Z] = [1.31, -.345]; let end = 0
      roll(rig, [[.785, 0, .605, .19]], (k, r, w) => real(k, () => wheel30(k, r / M, w / M, late)), { steer: 99 }); rig.add('body', null, k => real(k, () => { axle30(k); k.mirror(s => leg30(k, s, { welded: late })) }))
      const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { shield30(k, { sight: late }); saddle30(k) }))
      const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, Z, () => k.at(0, RAIL, 0, () => { cradle(k); k.moving('recoil', [0, 0, 0], () => { end = tube(k) }) }), [-up, 0, 0])))
      rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end + Math.cos(up) * RAIL) * M, (Z + Math.cos(up) * end - Math.sin(up) * RAIL) * M]] }; return { tur }
    },
  }
}
// M-30 of 1942-45 with the plain tube and riveted trails, as gun No 12671 in the Artillery Museum in St Petersburg and the batteries before Budapest, 2nd Ukrainian Front, winter 1944/45. Plain 4BO green: these guns carried no marks.
models['su-m-30-m1938'] = howitzer(cradle30, tube30, .24)
// D-1 of 1944-45 from Plant No 9 with welded trails, as the gun in the Artillery Museum in St Petersburg and the batteries in Belarus in 1944 and East Prussia in 1945. Plain 4BO green: these guns carried no marks.
models['su-d-1'] = howitzer(cradleD1, tubeD1, .2, { late: true })

// ================================================================ the 37 mm anti-aircraft gun 61-K
/** A screw jack of an anti-aircraft carriage at x, z: a tube with its cap and crank from y0 to y1, the screw below it on a round plate with n holes. */
export function jack(k, x, z, y0, y1, { r = .05, plate = .17, n = 6, crank = true, hole = .13, m = 'metal' } = {}) {
  k.at(x, 0, z, () => {
    ly(k, [[0, y0], [r, y0], [r, y1 - .02], [r * 1.12, y1 - .018], [r * 1.12, y1], [r * .8, y1 + .008], [r * .4, y1 + .01], [r * .4, y1 + .045], [0, y1 + .046]], { n: 14, hi: [3] }); ly(k, [[r * .6, .05], [r * .6, y0 + .01]], { m, n: 12 }); ly(k, [[plate, .012], [plate, .024], [plate * .96, .029], [r * 1.5, .033], [r * 1.3, .075], [r * .5, .08]], { n: 20, hi: [1] }); ly(k, [[0, .011], [plate, .012]], { n: 20 })
    k.one(() => ring(n, a => k.at(Math.sin(a) * plate * .72, .0305, Math.cos(a) * plate * .72, () => ly(k, [[plate * hole, 0], [0, .001]], { m: 'ink', n: 9 })))); if (crank === 'T') stick(k, [[-.13, y1 + .035, .02], [.13, y1 + .035, -.02]], .011, 'metal', 8); else if (crank) stick(k, [[0, y1 + .035, 0], [.02, y1 + .035, .1], [.022, y1 + .0, .12], [.022, y1 - .06, .125]], .009, 'metal', 6)
  })
}
/** The simple wheel of the gun carriages of the war: a pressed disc with two windows, its nuts and a long or a round cap. */
export function gunWheel(k, r, w, { nuts = 5, cap = 'long', block = 30 } = {}) {
  const h = w / 2, q = r * .665, disc = Array.from({ length: 36 }, (_, i) => [h * .34, Math.cos(i / 36 * PI * 2) * q * .9, Math.sin(i / 36 * PI * 2) * q * .9]), win = c => [[-.2, .6], [-.1, .56], [.1, .56], [.2, .6], [.3, .74], [.27, .8], [.1, .83], [-.1, .83], [-.27, .8], [-.3, .74]].map(([a, t]) => [h * .34, Math.cos(c + a) * q * t, Math.sin(c + a) * q * t])
  tire(k, r, w, { tread: 'none', rim: .65 }); ribTread(k, r, h, block); cut(k, disc, [win(.5), win(.5 + PI)], { th: .01, out: [1, 0, 0] })
  lx(k, [[q, h * .62], [q * 1.03, h * .78], [q * .985, h * .86], [q * .955, h * .8], [q * .95, h * .46], [q * .91, h * .42], [q * .89, h * .335]], { n: 30, hi: [1] }); lx(k, [[0, -h * .8], [q * .3, -h * .8], [q * .34, -h * .1]], { n: 18 }); lx(k, [[q * .86, -h * .3], [q * .93, -h * .3], [q, -h * .7]], { m: 'frame', n: 18 })
  lx(k, [[q * .56, h * .335], [q * .5, h * .5], [q * .46, h * .56], [q * .2, h * .58]], { n: 24, hi: [1] }); k.one(() => ring(nuts, a => nut(k, [h * .57, Math.cos(a) * q * .36, Math.sin(a) * q * .36], [1, 0, 0], r * .036), PI / 5))
  if (cap === 'long') lx(k, [[q * .2, h * .57], [q * .195, h * .8], [q * .17, h * .84], [q * .13, h * 1.1], [0, h * 1.12]], { n: 18, hi: [1, 3] }); else lx(k, [[q * .21, h * .57], [q * .205, h * .74], [q * .17, h * .9], [q * .09, h * 1.0], [0, h * 1.03]], { n: 18, soft: true })
}
/** A girder that gets smaller from a to b: [w, h] at each end, h along up. */
const girder = (k, a, b, [w0, h0], [w1, h1], { m = 'main', up = [0, 1, 0], n = 1 } = {}) => put(k, a, sub(b, a), () => { const l = Math.hypot(...sub(b, a)); k.loft([{ y: 0, p: rect(w0, h0) }, { y: l, p: rect(w1, h1) }], { m }) }, up)
/** The carriage of the 61-K: a long beam with a wide middle, two arms swung out, four jacks, two axles with their springs in the cross tubes, the folded stay of the barrel in front, the drawbar behind. */
function carriage61(k) {
  bar(k, [[-.15, .43], [.15, .43], [.15, .66], [-.15, .66]], -1.5, 1.5, { b: .008 }); for (const e of [1, -1]) girder(k, [0, .55, e * 1.49], [0, .58, e * 2.1], [.3, .215], [.19, .17])
  for (const s of [1, -1]) { for (const y of [.662, .431]) beam(k, [s * .135, y, -1.45], [s * .135, y, 1.45], .05, .012, { b: 0 }); for (const z of [-1.2, -.75, .75, 1.2]) k.at(s * .152, .545, z, () => box(k, .006, .2, .03, { b: 0 })) }
  // the middle: a box with slanting corners, the ring that the platform turns on
  k.at(0, .41, 0, () => k.plate([[-.34, -.28], [-.2, -.46], [.2, -.46], [.34, -.28], [.34, .28], [.2, .46], [-.2, .46], [-.34, .28]], .27, { b: .012, low: true })); ly(k, [[.4, .675], [.4, .7], [.33, .705], [.33, .725]], { n: 30, hi: [1] }); k.one(() => ring(16, a => k.at(Math.sin(a) * .37, .7, Math.cos(a) * .37, () => ly(k, [[.012, 0], [0, .009]], { n: 5 }))))
  // the side arms with hinge, hook and jack
  k.mirror(() => {
    k.at(.35, 0, 0, () => { ly(k, [[0, .42], [.045, .42], [.045, .7], [.03, .705], [.03, .72], [0, .72]], { n: 14, hi: [2] }); for (const y of [.475, .635]) k.at(0, y, 0, () => box(k, .14, .03, .18, { b: .006 })) })
    girder(k, [.38, .555, 0], [1.56, .575, 0], [.17, .19], [.14, .15]); for (const y of [.655, .457]) beam(k, [.4, y, .0], [1.5, y + (y > .6 ? .0 : .035), 0], .19 - .01, .008, { b: 0 }); jack(k, 1.6, 0, .4, .8); k.at(1.52, .575, 0, () => box(k, .1, .17, .15, { b: .01 }))
    for (const z of [.082, -.082]) { k.at(1.2, .57, z, () => { box(k, .09, .09, .018, { b: .004 }); k.at(0, .01, Math.sign(z) * .016, () => box(k, .04, .045, .016, { m: 'ink', b: 0 })) }) } k.at(.95, .6, .088, () => box(k, .05, .05, .016, { b: 0 })); beam(k, [1.655, .78, 0], [1.655, .46, 0], .014, .014, { m: 'metal', b: 0 })
  })
  for (const e of [1, -1]) { jack(k, 0, e * 2.16, .44, .82, { r: .052 }); k.at(0, .58, e * 2.12, () => box(k, .15, .17, .08, { b: .01 })); k.at(0, .675, e * 1.93, () => lx(k, [[.03, -.045], [.036, -.045], [.036, .045], [.03, .045]], { n: 14 })); stick(k, [[.02, .46, e * 2.2], [.02, .44, e * 2.27], [.02, .49, e * 2.3], [.02, .53, e * 2.29]], .015, 'main', 6) }
  // the axles: a cast saddle on the beam, cross tubes, a case with holes on each, two rods and an arm to the wheel
  for (const e of [1, -1]) k.at(0, 0, e * 1.715, () => {
    k.loft([{ y: .655, p: rect(.34, .3, .03) }, { y: .7, p: rect(.33, .28, .03) }, { y: .775, p: rect(.24, .15, .03), hi: 1 }], { m: 'main' }); k.at(0, .72, .1, () => lx(k, [[0, -.16], [.028, -.16], [.034, -.15], [.034, .15], [.028, .16], [0, .16]], { n: 14, hi: [1, 3] }))
    k.mirror(() => {
      k.at(0, .62, 0, () => { lx(k, [[.07, .15], [.095, .155], [.095, .2], [.078, .205], [.078, .36], [.09, .365], [.09, .5], [.075, .51], [0, .51]], { n: 24, hi: [1, 5] }); for (const a of [.6, 1.6, 2.5, -.6, -1.6, -2.5]) k.at(.178, Math.cos(a) * .095, Math.sin(a) * .095, () => box(k, .05, .025, .03, { b: 0 })) })
      k.at(.44, .735, 0, () => { box(k, .19, .05, .12, { b: .006 }); for (const x of [-.05, 0, .05]) k.at(x, .0255, 0, () => ly(k, [[.011, 0], [0, .001]], { m: 'ink', n: 8 })); for (const z of [.065, -.065]) k.at(.05, -.02, z, () => box(k, .1, .07, .016, { b: 0 })) })
      for (const z of [.045, -.045]) { turned(k, [.48, .725, z], [.66, .6, z], [[0, 0], [.014, 0], [.014, 1], [0, 1]], { n: 8 }); k.at(.5, .725, z, () => lz(k, [[0, -.02], [.022, -.02], [.022, .02], [0, .02]], { n: 10 })) }
      beam(k, [.35, .5, 0], [.66, .36, 0], .07, .045, { b: .008 }); k.at(.35, .52, 0, () => box(k, .07, .1, .1, { b: .01 })); k.at(.665, .44, 0, () => { box(k, .04, .34, .09, { b: .01 }); lx(k, [[0, -.02], [.13, -.02], [.135, .0], [.135, .03], [0, .03]], { n: 24, hi: [1] }) })
      if (e < 0) turned(k, [.6, .42, -.14], [.09, .5, -.36], [[0, 0], [.014, 0], [.014, 1], [0, 1]], { n: 8 })
    })
  })
  // in front: the stay that carries the barrel on the road, laid down over the jack
  k.mirror(() => { for (const x of [.185, .245]) k.at(x, .725, 1.7, () => flank(k, 0, [[-.05, -.06], [.055, -.06], [.045, .03], [.02, .055], [-.02, .055], [-.045, .03]], .014, { b: 0 })); k.at(.215, .74, 1.7, () => lx(k, [[0, -.05], [.016, -.05], [.016, .05], [0, .05]], { m: 'metal', n: 8 })); beam(k, [.215, .74, 1.7], [.13, .36, 2.65], .034, .05, { b: .006 }); k.at(.13, .36, 2.65, () => lx(k, [[0, -.02], [.03, -.02], [.03, .02], [0, .02]], { n: 12 })) })
  for (const t of [.38, .7]) { const x = lerp(.215, .13, t), y = lerp(.74, .36, t), z = lerp(1.7, 2.65, t); beam(k, [-x, y, z], [x, y, z], .05, .014, { up: [0, .93, .37], b: 0 }) } k.at(0, .36, 2.65, () => lx(k, [[0, -.13], [.014, -.13], [.014, .13], [0, .13]], { m: 'metal', n: 8 }))
  // behind: the ring that steers and the drawbar with its eye
  { const q = a => [Math.sin(a) * .22, .5, -1.72 - Math.cos(a) * .36], P = [-1.3, -.8, -.3, .3, .8, 1.3].map(q); for (let i = 0; i < 5; i++) beam(k, P[i], P[i + 1], .03, .06, { b: 0 }); k.at(0, .49, -2.1, () => box(k, .12, .08, .12, { b: .015 })) }
  turned(k, [0, .49, -2.1], [0, .24, -3.0], [[0, 0], [.045, 0], [.045, .08], [.034, .1], [.034, .9], [.04, .91], [.04, .96], [0, .97]], { n: 14, hi: [2] }); put(k, [0, .222, -3.07], [0, .95, -.3], () => { ly(k, [[.03, -.016], [.055, -.016], [.06, 0], [.055, .016], [.03, .016], [.025, 0], [.03, -.016]], { m: 'metal', n: 18 }) })
}
/** A spoked hand wheel that looks up: r its radius, n spokes. */
export const spoked = (k, r, n, m = 'main') => { ly(k, [[r - .012, -.006], [r, -.012], [r + .012, 0], [r, .012], [r - .012, .006], [r - .012, -.006]], { m, n: 28 }); k.one(() => ring(n, a => { const c = [Math.sin(a), Math.cos(a)]; beam(k, [c[0] * .02, 0, c[1] * .02], [c[0] * r, 0, c[1] * r], .022, .01, { m, b: 0 }) })); ly(k, [[0, -.02], [.032, -.02], [.032, .02], [.02, .03], [0, .03]], { m, n: 14 }) }
/** A grip on the rim of a hand wheel, standing along Y. */
const grip = k => ly(k, [[.012, 0], [.014, .02], [.02, .07], [.013, .085], [0, .088]], { m: 'frame', n: 10 })
/** What turns: the round platform with seats and foot plates, two cheeks, the spring tubes, the wheels of both layers, the shell chute and the sight. */
function platform61(k, up) {
  ly(k, [[0, .728], [.915, .728], [.93, .724], [.93, .735], [.915, .742], [0, .742]], { n: 44, hi: [3] }); ly(k, [[.9, .69], [.905, .728]], { n: 44 }); k.one(() => ring(12, a => k.at(0, 0, 0, () => k.at(0, .7, .66, () => box(k, .01, .05, .46, { b: 0 })), [0, a, 0]))); k.one(() => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i - 4) * .2 + (j % 2) * .1, z = (j - 4) * .2; if (Math.hypot(x, z) < .86 && (Math.abs(x) > .2 || z < -.5)) k.at(x, .742, z, () => ly(k, [[.009, 0], [0, .005]], { n: 4 })) } })
  k.mirror(() => {
    // a cheek: it leans forward, its edge bent out
    const P = [[-.125, 1.37], ...round([-.05, 1.395], .07, -PI / 2, PI / 2, 8), [.1, 1.3], [.24, 1.27], [.35, 1.22], [.41, 1.13], [.43, 1.0], [.42, .742], [.0, .742], [.03, .82], [.03, .98], [-.02, 1.12], [-.1, 1.27]]; flank(k, .17, P, .018, { b: 0 }); const E = P.slice(8, 15); for (let i = 0; i + 1 < E.length; i++) beam(k, [.188, E[i][1], E[i][0]], [.188, E[i + 1][1], E[i + 1][0]], .05, .01, { up: [0, E[i + 1][0] - E[i][0], -(E[i + 1][1] - E[i][1])], b: 0 })
    k.at(.17, 1.395, -.05, () => lx(k, [[.055, 0], [.055, .03], [.045, .036], [.03, .036], [.03, .05], [0, .05]], { n: 20, hi: [1] })); rivets(k, [.18, .78, .06], [.18, .78, .38], 5, [1, 0, 0], .009); k.at(.181, .95, .22, () => lx(k, [[.1, 0], [.1, .012], [.085, .02], [0, .02]], { n: 22, hi: [1] }))
    // the spring tube in front of it, the foot plate, the seat with its holes and its back
    turned(k, [.1, 1.12, .34], [.1, 1.06, 1.04], [[0, 0], [.038, 0], [.038, .92], [.044, .925], [.044, .99], [.036, 1], [0, 1]], { n: 16, hi: [3] }); k.at(.1, 1.12, .36, () => box(k, .1, .11, .05, { b: .01 }))
    k.at(.47, .742, .8, () => { k.at(0, .1, .06, () => k.plate([[-.13, -.13], [.13, -.13], [.13, .1], [.08, .14], [-.08, .14], [-.13, .1]], .01, { b: 0 }), [-.9, 0, 0]); for (const x of [-.08, .08]) flank(k, x, [[-.08, 0], [.13, 0], [.12, .16]], .01, { b: 0 }) })
    k.at(.48, .742, -.35, () => { ly(k, [[.05, 0], [.05, .012], [.022, .02], [.022, .1], [0, .1]], { n: 14 }); k.at(0, .13, 0, () => ly(k, [[0, -.04], [.09, -.038], [.13, -.012], [.155, .012], [.165, .01], [.163, .018], [.15, .02], [.125, -.002], [.08, -.018], [0, -.02]], { n: 24, hi: [5] }), [0, 0, 0], [1.15, 1, 1]); k.one(() => { for (const [x, z] of [[-.12, .06], [-.12, -.05], [.12, .06], [.12, -.05], [-.05, .1], [.05, .1], [-.05, -.1], [.05, -.1]]) put(k, [x * .88, .123 + (Math.hypot(x, z) - .11) * .9, z * .95], [-x * 5, 1, -z * 5], () => ly(k, [[.016, 0], [0, .001]], { m: 'ink', n: 8 })) }); beam(k, [0, .09, -.1], [0, .22, -.25], .05, .012, { up: [0, .7, .7], b: 0 }); { const q = a => [Math.sin(a) * .24, .28, -.03 - Math.cos(a) * .24]; for (let i = -2; i < 2; i++) beam(k, q(i * .38), q((i + 1) * .38), .01, .09, { b: 0 }) } })
  })
  k.at(0, 1.02, .2, () => lx(k, [[.055, -.17], [.055, .17]], { n: 16 })); k.at(0, .85, .25, () => box(k, .32, .2, .3, { m: 'frame', b: .02 }))
  // right: the flat wheel that turns the gun; left: two upright wheels on one column that raise it
  k.at(-.53, 0, .28, () => { ly(k, [[.075, .742], [.075, .76], [.045, .775], [.04, 1.12], [.05, 1.13], [.05, 1.17], [.03, 1.18], [.03, 1.26]], { n: 18, hi: [1, 5] }); k.at(0, 1.28, 0, () => { spoked(k, .2, 4); for (const s of [1, -1]) k.at(s * .17, .01, .06, () => grip(k)) }) }); turned(k, [-.5, .86, .28], [-.18, .88, .25], [[.03, 0], [.03, 1]], { n: 10 }); k.at(-.53, .86, .28, () => box(k, .12, .12, .12, { b: .018 }))
  k.at(.57, 0, .33, () => { ly(k, [[.07, .742], [.07, .758], [.03, .77], [.03, .9], [.055, .91], [.055, 1.1], [.065, 1.105], [.065, 1.14], [.04, 1.15], [.036, 1.34], [0, 1.34]], { n: 18, hi: [1, 6] }); k.at(0, 1.4, 0, () => { box(k, .07, .11, .09, { b: .015 }); for (const s of [1, -1]) put(k, [s * .08, 0, 0], [s, 0, 0], () => { spoked(k, .15, 5); k.at(.05, .005, s * .135, () => grip(k)) }); lx(k, [[0, -.09], [.02, -.09], [.02, .09], [0, .09]], { n: 10 }) }); k.at(.0, 1.0, -.06, () => lz(k, [[0, -.03], [.045, -.03], [.045, .0]], { n: 14 })) }); turned(k, [.55, .98, .33], [.18, .98, .3], [[.034, 0], [.034, 1]], { n: 12 })
  // behind: the chute that lets the empty cases slide forward under the gun, between two bent guard tubes
  { const A = [[-.7, 1.29], [-.69, 1.16], [-.64, 1.04], [-.55, .93], [-.42, .84], [-.26, .79]], W = [.085, .075, .065, .06, .058, .058]; k.one(() => { const S = 6; begin(k, 'main'); for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j < S; j++) for (const d of [0, -.008]) { const t = (q, n) => { const a = n / S * PI - PI / 2, u = A[Math.max(0, q - 1)], v = A[Math.min(A.length - 1, q + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]), o = [(v[1] - u[1]) / l, -(v[0] - u[0]) / l], r = W[q] + d, c = Math.cos(a) * r, x = Math.sin(a) * r; return [x, A[q][1] + o[1] * c, A[q][0] + o[0] * c] }, P = [t(i, j), t(i, j + 1), t(i + 1, j + 1), t(i + 1, j)], m = [0, 1, 2].map(z => (P[0][z] + P[2][z]) / 2), c = [0, (A[i][1] + A[i + 1][1]) / 2, (A[i][0] + A[i + 1][0]) / 2]; face(k, ...P, sub(m, c).map(x => x * (d ? -1 : 1))) } }) }
  for (const s of [1, -1]) pipe(k, [[s * .085, .74, -.76], [s * .085, 1.12, -.75], [s * .085, 1.2, -.72], [s * .085, 1.16, -.66], [s * .085, .74, -.63]], .0125, 'main', 6)
  sight61(k, [0, 1.395 + Math.sin(up) * .45 + Math.cos(up) * .25, -.05 + Math.cos(up) * .45 - Math.sin(up) * .25])
}
/** The automatic sight of the 61-K, always level: the cross tube with an eyepiece for each layer, the head on its turning rings at the left, the speed drum, the small wheel at the right. */
function sight61(k, at) {
  // it stands on the case and is kept level by two links at each side
  k.mirror(() => { for (const [y, z, d] of [[1.27, .06, -.05], [1.2, .32, .05]]) { beam(k, [.2, y, z], [.2, at[1] - .01, at[2] + d], .012, .028, { up: [0, 0, 1], b: 0 }); k.at(.2, y, z, () => lx(k, [[0, -.012], [.022, -.012], [.022, .016], [0, .016]], { n: 10 })) } k.at(.2, at[1], at[2], () => box(k, .03, .06, .17, { b: .005 })); beam(k, [.075, at[1] - .03, at[2] + .03], [.08, at[1] - .2, at[2] + .05], .02, .08, { up: [0, 0, 1], b: 0 }) })
  k.at(...at, () => {
    lx(k, [[0, -.42], [.026, -.42], [.026, -.24], [.036, -.235], [.036, .28], [.026, .285], [.026, .42], [0, .42]], { n: 14, hi: [3] }); k.at(0, -.02, -.02, () => box(k, .2, .1, .2, { b: .015 })); k.at(.1, .06, .0, () => box(k, .12, .09, .12, { b: .012 })); k.at(-.03, .15, -.01, () => lx(k, [[0, -.025], [.075, -.025], [.082, -.018], [.082, .018], [.075, .025], [.03, .025], [.03, .035], [0, .035]], { n: 24, hi: [1, 3] })); k.at(-.03, .05, -.01, () => box(k, .05, .1, .07, { b: .008 }))
    k.at(.35, 0, .04, () => { ly(k, [[.04, -.05], [.045, .03], [.03, .04], [.03, .09], [.078, .095], [.082, .1], [.082, .12], [.07, .124], [.07, .13], [.082, .134], [.082, .15], [.05, .157], [.03, .165], [.03, .19]], { n: 22, hi: [5, 9] }); k.at(0, .25, 0, () => { lx(k, [[0, -.07], [.045, -.07], [.066, -.05], [.072, 0], [.066, .05], [.045, .07], [0, .07]], { n: 18, soft: true }); for (const s of [1, -1]) put(k, [s * .065, 0, 0], [s, 0, 0], () => ly(k, [[.028, 0], [.032, .012], [.032, .03], [.02, .036], [0, .036]], { m: 'frame', n: 14, hi: [1] })); k.at(0, .0, .066, () => lz(k, [[.03, 0], [.03, .018], [.022, .02], [0, .016]], { m: 'glass', n: 14 })); stick(k, [[.01, .06, 0], [.01, .14, 0]], .011, 'metal', 8) }) })
    turned(k, [-.17, 0, .02], [-.38, .19, .09], [[0, 0], [.035, 0], [.035, .3], [.022, .34], [.02, .9], [.02, 1]], { n: 12 }); put(k, [-.38, .19, .09], [-.21, .19, .07], () => { spoked(k, .08, 3); k.at(.0, .0, .08, () => grip(k)) })
    k.mirror(() => { k.at(.42, .0, 0, () => box(k, .06, .08, .07, { b: .01 })); k.at(.44, .03, 0, () => { lz(k, [[0, -.36], [.022, -.36], [.03, -.35], [.03, -.31], [.018, -.3], [.018, .05], [.028, .06], [.028, .12], [0, .12]], { m: 'frame', n: 14, hi: [2] }); k.at(0, 0, .121, () => lz(k, [[.02, 0], [0, .002]], { m: 'glass', n: 12 })); k.at(0, -.04, -.2, () => lz(k, [[0, -.02], [.03, -.02], [.03, .02], [0, .02]], { m: 'frame', n: 14 })) }); k.at(.2, .05, .1, () => lz(k, [[0, -.07], [.03, -.07], [.03, .07], [.036, .075], [.036, .1], [0, .1]], { n: 14, hi: [3] })) })
  })
}
/** The gun of the 61-K: the long case with the clip standing in its guide, the collar with the brake below. The trunnions are 0, +Z the muzzle. */
function gun61(k) {
  flank(k, 0, [[-.37, -.12], [-.35, .1], [-.28, .12], [.5, .13], [.62, .125], [.62, -.155], [-.2, -.155], [-.33, -.15]], .2, { b: .008 }); for (const s of [1, -1]) { beam(k, [s * .104, .095, -.3], [s * .104, .105, .58], .012, .03, { b: 0 }); beam(k, [s * .104, -.13, -.25], [s * .104, -.13, .6], .012, .03, { b: 0 }); rivets(k, [s * .108, -.13, -.2], [s * .108, -.13, .55], 9, [s, 0, 0], .008); k.at(s * .103, .0, .33, () => { box(k, .01, .1, .13, { b: .002 }); k.at(s * .008, -.01, 0, () => box(k, .008, .05, .07, { m: 'ink', b: 0 })) }); rivets(k, [s * .102, .04, .5], [s * .102, -.07, .5], 3, [s, 0, 0], .009); k.at(s * .11, 0, .58, () => box(k, .02, .25, .05, { b: .004 })); lx(k, [[0, s > 0 ? .095 : -.17], [.045, s > 0 ? .095 : -.17], [.045, s > 0 ? .17 : -.095], [0, s > 0 ? .17 : -.095]], { n: 18, m: 'metal' }) }
  // the back: a hinged door, a buffer, the hole that the cases leave through
  k.at(0, .01, -.365, () => { box(k, .16, .15, .03, { b: .006 }); k.at(0, .03, -.016, () => lz(k, [[0, -.05], [.03, -.05], [.036, -.04], [.036, 0]], { n: 14, hi: [1] })) }); k.at(0, -.135, -.34, () => box(k, .12, .05, .05, { m: 'ink', b: 0 })); beam(k, [-.112, .02, -.1], [-.112, -.1, -.2], .016, .03, { b: 0 }); stick(k, [[-.11, .03, -.09], [-.16, .035, -.085], [-.2, .04, -.08]], .012, 'metal', 8)
  // the guide of the clips: two walls open on top, five rounds in their clip
  for (const s of [1, -1]) k.at(s * .046, 0, 0, () => flank(k, 0, [[-.24, .115], [-.25, .27], [-.22, .32], [-.14, .31], [.06, .28], [.14, .22], [.15, .125]], .01, { b: 0 })); k.at(0, .19, -.252, () => box(k, .1, .16, .012, { b: 0 })); beam(k, [-.05, .295, -.2], [.05, .295, -.2], .02, .012, { b: 0 })
  for (let i = 0; i < 5; i++) k.at(0, .2 + i * .046, -.215, () => lz(k, [[0, 0], [.024, 0], [.024, .008], [.0215, .01], [.0205, .17], [.0185, .215], [.0185, .25], [.0165, .3], [.009, .355], [0, .365]], { m: 'trim', n: 12, hi: [1] })); k.at(0, .295, -.21, () => box(k, .034, .24, .02, { m: 'metal', b: 0 }))
  // the collar round the tube with the ring in front, the brake below on its bracket
  lz(k, [[.1, .6], [.1, .63], [.082, .68], [.078, .8], [.068, 1.04], [.074, 1.05], [.074, 1.1], [.066, 1.115], [.045, 1.12]], { n: 26, hi: [1, 5] }); k.at(0, -.115, 0, () => { lz(k, [[0, .6], [.034, .6], [.034, 1.18], [.04, 1.185], [.04, 1.24], [.032, 1.25], [0, 1.25]], { n: 18, hi: [3] }); lz(k, [[.016, 1.25], [.016, 1.29], [0, 1.29]], { n: 6, m: 'metal' }) }); for (const z of [.72, .98]) k.at(0, -.075, z, () => box(k, .07, .1, .07, { b: .01 })); for (const s of [1, -1]) { k.at(s * .035, -.07, .98, () => lx(k, [[0, -.014], [.02, -.014], [.02, .014], [0, .014]], { n: 10, m: 'metal' })); nut(k, [s * .05, -.03, .72], [s, 0, 0], .014, 'metal') }
  // the toothed arc that lifts it
  k.one(() => { begin(k, 'frame'); const R = .36, p = (a, r, x) => [x, Math.cos(a) * r, Math.sin(a) * r], a0 = PI * .78, N = 18; for (let i = 0; i < N; i++) { const a = a0 + i * .05, b = a + .025, c = a + .05; for (const [u, v, q] of [[a, b, R], [b, c, R - .018]]) { for (const e of [1, -1]) face(k, p(u, .28, .05 + e * .014), p(v, .28, .05 + e * .014), p(v, q, .05 + e * .014), p(u, q, .05 + e * .014), [e, 0, 0]); face(k, p(u, q, .036), p(v, q, .036), p(v, q, .064), p(u, q, .064), [0, Math.cos(u), Math.sin(u)]); face(k, p(u, .28, .036), p(v, .28, .036), p(v, .28, .064), p(u, .28, .064), [0, -Math.cos(u), -Math.sin(u)]) } } }); for (const a of [PI * .8, PI * 1.04]) beam(k, [.05, Math.cos(a) * .3, Math.sin(a) * .3], [.05, -.14, Math.sin(a) * .16 + .02], .02, .04, { m: 'frame', b: 0 })
  k.moving('recoil', [0, 0, 0], () => { lz(k, [[.046, 1.0], [.046, 1.2], [.041, 1.21], [.0365, 1.9], [.031, 2.64]], { n: 20, hi: [1] }); lz(k, [[.031, 2.63], [.037, 2.635], [.037, 2.69], [.034, 2.695], [.034, 2.71], [.038, 2.715], [.038, 2.76], [.037, 2.79], [.062, 3.05], [.056, 3.052]], { n: 22, hi: [1, 5, 8] }); lz(k, [[.056, 3.051], [.022, 2.84], [0, 2.84]], { m: 'ink', n: 18 }) })
  return 3.05
}
// 61-K of 1941-42, before the shields, on the simple wheels with two windows: as the gun at the Stalin Line near Minsk and the guns round Moscow and Stalingrad. Ready to fire on its four jacks, the barrel stay laid down. Plain 4BO green, no marks.
models['su-61-k-m1939'] = {
  family: 'su-61-k', real: true, paint: GREEN,
  build(rig) {
    const up = .5; let end = 0
    roll(rig, [[.775, 1.715, .41, .17], [.775, -1.715, .41, .17]], (k, r, w) => gunWheel(k, r, w), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage61(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => platform61(k, up)))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, 1.395, -.05, () => { end = gun61(k) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (1.395 + Math.sin(up) * end) * M, (-.05 + Math.cos(up) * end) * M]] }; return { tur }
  },
}

// ================================================================ the 85 mm anti-aircraft gun 52-K
/** A coil spring from a to b, r its radius, n turns. */
export const coil = (k, a, b, r, n, t = .012, m = 'main') => { const d = sub(b, a), l = Math.hypot(...d); put(k, a, d, () => { k.tube(Array.from({ length: n * 6 + 1 }, (_, i) => { const f = i / 6 * PI * 2; return [Math.cos(f) * r, i / (n * 6) * l, Math.sin(f) * r] }), t, { m, n: 4, step: 1 }) }, [0, 0, 1]) }
/** The carriage of the 52-K: beam, pedestal, perforated wings, two arms with jacks, sprung axles, the barrel stay in front with its two braces, the drawbar behind. */
function carriage52(k) {
  bar(k, [[-.14, .39], [.14, .39], [.14, .62], [-.14, .62]], -1.75, 1.75, { b: .008 }); for (const e of [1, -1]) girder(k, [0, .505, e * 1.74], [0, .53, e * 2.14], [.28, .23], [.2, .2]); for (const s of [1, -1]) { for (const y of [.622, .391]) beam(k, [s * .13, y, -1.7], [s * .13, y, 1.7], .06, .012, { b: 0 }); for (const z of [-1.45, -1.05, 1.05, 1.45]) { k.at(s * .145, .5, z, () => { box(k, .016, .07, .05, { b: 0 }); k.at(s * .014, 0, 0, () => box(k, .014, .035, .03, { m: 'metal', b: 0 })) }) } }
  for (const z of [-1.3, 1.32]) k.at(0, .63, z, () => box(k, .2, .012, .3, { b: 0 }))
  k.at(0, .39, 0, () => k.plate([[-.5, -.13], [-.3, -.44], [.3, -.44], [.5, -.13], [.5, .13], [.3, .44], [-.3, .44], [-.5, .13]], .225, { b: .01, low: true }))
  // the pedestal with its bolts and a seam
  ly(k, [[.43, .615], [.43, .64], [.375, .648], [.368, .66], [.21, 1.1], [.235, 1.105], [.235, 1.145], [0, 1.15]], { n: 30, hi: [1, 5] }); k.one(() => ring(16, a => k.at(Math.sin(a) * .402, .645, Math.cos(a) * .402, () => ly(k, [[.014, 0], [.014, .012], [0, .014]], { n: 6 })))); k.at(0, .72, -.345, () => box(k, .16, .1, .03, { b: .004 }), [-.35, 0, 0])
  // the four wings: sheet with rows of holes, a bent rim
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const R = .9, A = Array.from({ length: 9 }, (_, i) => lerp(.17, PI / 2 - .13, i / 8)).map(a => [Math.sin(a) * R * sx, Math.cos(a) * R * sz]), P = [[.155 * sx, .44 * sz], ...A, [.5 * sx, .12 * sz], [.5 * sx, .15 * sz], [.31 * sx, .44 * sz]]; k.at(0, .55, 0, () => { k.plate(sx * sz > 0 ? P : P.slice().reverse(), .014, { b: 0 }); k.one(() => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = .2 + i * .084 + (j % 2) * .042, z = .17 + j * .084; if (Math.hypot(x, z) < .85 && Math.hypot(x, z) > .55 && !(x < .5 && z < .44 && x * .44 + z * .2 < .3)) k.at(x * sx, .0145, z * sz, () => ly(k, [[.0145, 0], [0, .001]], { m: 'ink', n: 5 })) } }) }); for (let i = 0; i < 8; i++) beam(k, [A[i][0], .545, A[i][1]], [A[i + 1][0], .545, A[i + 1][1]], .008, .03, { b: 0 }) }
  // the arms; the pointed stake on the side of each
  k.mirror(() => {
    k.at(.5, 0, 0, () => { ly(k, [[0, .375], [.05, .375], [.05, .645], [.035, .65], [.035, .675], [0, .675]], { n: 16, hi: [2] }); for (const y of [.415, .6]) k.at(.02, y, 0, () => box(k, .16, .03, .2, { b: .006 })) })
    girder(k, [.54, .5, 0], [1.86, .54, 0], [.17, .2], [.13, .14]); beam(k, [.56, .603, 0], [1.84, .612, 0], .19, .01, { b: 0 }); jack(k, 1.905, 0, .38, .79, { r: .056, plate: .21, n: 5, crank: 'T', hole: .17, m: 'main' }); k.at(1.84, .54, 0, () => box(k, .08, .16, .13, { b: .01 }))
    { k.at(1.35, .625, 0, () => { ly(k, [[.05, 0], [.05, .02], [.03, .025], [.03, .035], [0, .036]], { n: 14, hi: [1] }); k.at(.07, .01, 0, () => box(k, .05, .03, .03, { m: 'metal', b: 0 })) }); flank(k, 1.66, [[-.055, .61], [.055, .61], [.0, .7]], .012, { b: 0 }) }
    k.at(1.2, .5, -.115, () => { k.at(0, 0, 0, () => k.plate([[-.36, -.05], [.3, -.05], [.43, 0], [.3, .05], [-.36, .05]], .012, { b: 0 }), [PI / 2, 0, 0]); k.one(() => { for (let i = 0; i < 9; i++) k.at(-.28 + i * .065, 0, -.0005, () => lz(k, [[0, -.001], [.009, 0]], { m: 'ink', n: 6 })) }); for (const x of [-.2, .15]) k.at(x, .03, .01, () => box(k, .04, .12, .03, { b: 0 })); stick(k, [[-.42, -.03, -.0], [-.3, -.03, -.0]], .02, 'main', 8) })
  })
  for (const e of [1, -1]) { jack(k, 0, e * 2.2, .39, .83, { r: .058, plate: .21, n: 5, crank: 'T', hole: .17, m: 'main' }); k.at(0, .53, e * 2.14, () => box(k, .15, .18, .08, { b: .01 })) }
  // the axles: a saddle, cross tubes, a horn on each that holds the spring, the wheel carried below it
  for (const e of [1, -1]) k.at(0, 0, e * 1.92, () => {
    bar(k, [[-.17, .6], [.17, .6], ...round([0, .6], .175, PI / 2, -PI / 2, 12)], -.13, .13, { b: .012 }); for (const z of [-.09, .09]) bar(k, [...round([0, .6], .19, PI * .45, -PI * .45, 12)], z - .016, z + .016, { b: .004 }); for (const x of [-.17, .17]) k.at(x, .655, 0, () => { lx(k, [[.085, -.03], [.1, -.028], [.1, .028], [.085, .03]], { n: 22, hi: [1] }); for (const z of [-.1, .1]) k.at(0, 0, z, () => box(k, .05, .05, .04, { b: .004 })) })
    k.mirror(() => {
      k.at(0, .655, 0, () => lx(k, [[.068, .18], [.068, .38], [.085, .385], [.085, .5], [0, .5]], { n: 18, hi: [2] }))
      flank(k, .45, [[-.085, .57], [.085, .57], [.1, .68], [.05, .8], [.045, .95], [-.045, .95], [-.05, .8], [-.1, .68]], .055, { b: .01 }); beam(k, [.45, .935, 0], [.64, .955, 0], .1, .05, { b: .012 })
      k.at(.64, 0, 0, () => { ly(k, [[.05, .965], [.065, .97], [.065, .985], [.04, .99], [.03, 1.02], [0, 1.02]], { n: 16, hi: [1] }); ly(k, [[.03, .55], [.03, .95]], { n: 10 }); ly(k, [[0, .53], [.065, .53], [.065, .55], [.04, .555]], { n: 16, hi: [1] }) }); coil(k, [.64, .56, 0], [.64, .93, 0], .05, 7)
      beam(k, [.47, .6, 0], [.72, .5, 0], .1, .05, { b: .01 }); k.at(.73, .47, 0, () => { box(k, .05, .2, .11, { b: .012 }); lx(k, [[0, -.03], [.14, -.03], [.15, -.01], [.15, .05], [0, .05]], { n: 20, hi: [1] }) })
      if (e < 0) turned(k, [.66, .46, -.16], [.1, .55, -.34], [[0, 0], [.016, 0], [.016, 1], [0, 1]], { n: 8 })
    })
  })
  // the stay of the barrel: two bent tubes, two rungs, a fork on top; braces to the pedestal
  k.mirror(() => { k.at(.25, .68, 1.92, () => { box(k, .05, .08, .09, { b: .006 }); lx(k, [[0, -.05], [.016, -.05], [.016, .05], [0, .05]], { n: 8, m: 'metal' }) }); stick(k, [[.25, .68, 1.92], [.25, .98, 1.92], [.235, 1.08, 1.92], [.045, 1.72, 1.94]], .021, 'main', 8); beam(k, [.2, 1.09, 1.92], [.235, 1.17, 1.92], .012, .1, { up: [0, 0, 1], b: 0 }) }); for (const y of [.9, 1.14]) { const x = y < 1 ? .25 : .217; k.at(0, y, 1.92, () => lx(k, [[.016, -x], [.016, x]], { n: 8 })) }
  k.at(0, 1.72, 1.94, () => { bar(k, [[-.065, -.06], [.065, -.06], [.05, .03], [-.05, .03]], -.03, .03, { b: .004 }); k.at(0, .095, 0, () => lz(k, [[.068, -.05], [.08, -.05], [.086, -.04], [.086, .04], [.08, .05], [.068, .05], [.068, -.05]], { n: 24, hi: [1] })); k.at(-.095, .1, 0, () => lz(k, [[0, -.03], [.018, -.03], [.018, .03], [0, .03]], { n: 8 })); stick(k, [[.085, .15, 0], [.13, .155, 0], [.15, .12, 0], [.145, .05, 0]], .009, 'metal', 6) })
  for (const [x, y] of [[-.06, .99], [.075, 1.0]]) { turned(k, [x, y, .24], [x, y - .02, 2.26], [[0, 0], [.022, 0], [.022, .05], [.018, .055], [.021, .5], [.021, .9], [.026, .905], [.026, .915], [.018, .92], [.018, .97], [.024, .975], [.024, 1], [0, 1]], { n: 10, hi: [6] }) } k.at(0, 1.0, .25, () => box(k, .2, .06, .05, { b: .008 })); k.at(0, .975, 1.925, () => box(k, .22, .03, .04, { b: 0 })); k.at(0, .94, 1.92, () => box(k, .03, .06, .03, { b: 0 }))
  // behind: the ring that steers, the drawbar stood up
  { const q = a => [Math.sin(a) * .22, .58, -1.93 - Math.cos(a) * .32], P = [-1.3, -.8, -.3, .3, .8, 1.3].map(q); for (let i = 0; i < 5; i++) beam(k, P[i], P[i + 1], .03, .07, { b: 0 }); k.at(0, .6, -2.3, () => box(k, .11, .12, .14, { b: .015 })) }
  turned(k, [0, .62, -2.32], [0, 1.6, -2.42], [[0, 0], [.05, 0], [.05, .08], [.042, .1], [.034, .88], [.045, .89], [.045, .95], [.03, .97], [.022, 1.01], [0, 1.02]], { n: 14, hi: [1, 4] }); k.at(0, 1.655, -2.426, () => lx(k, [[.032, -.016], [.056, -.016], [.062, 0], [.056, .016], [.032, .016], [.026, 0], [.032, -.016]], { m: 'metal', n: 18 }))
}
const T52 = [1.785, -.656]
/** A box with a lens-like round glass or two on one face (that face looks along +Z), a lid on top: the dials that showed the layers what to follow. */
const dials = (k, w, h, d, at) => { box(k, w, h, d, { b: .012 }); k.at(0, h / 2, 0, () => box(k, w * 1.06, .014, d * 1.06, { b: .004 })); for (const [x, y] of at) k.at(x, y, d / 2, () => { lz(k, [[.034, -.004], [.034, .01], [.03, .014], [.025, .014], [.024, .006]], { n: 16, hi: [1] }); lz(k, [[.0245, .006], [0, .0065]], { m: 'glass', n: 14 }) }); for (const [x, y] of [[-.44, .44], [.44, .44], [-.44, -.44], [.44, -.44]]) k.at(x * w, y * h, d / 2, () => lz(k, [[.008, 0], [0, .006]], { n: 6 })) }
/** What turns on the pedestal: two cheeks that lean back to the trunnions, the cases of the gears, both hand wheels, the dial boxes, the two balance cylinders, the fuze setter at the left. */
function mount52(k) {
  const [Y, Z] = T52
  ly(k, [[.225, 1.145], [.225, 1.19], [.24, 1.195], [.24, 1.215], [0, 1.22]], { n: 30, hi: [3] }); k.at(0, 1.27, -.02, () => box(k, .46, .13, .5, { b: .015 })); k.at(0, 1.35, .13, () => box(k, .44, .22, .22, { b: .02 })); for (const x of [-.15, 0, .15]) for (const y of [1.28, 1.42]) nut(k, [x, y, .24], [0, 0, 1], .013)
  for (const x of [-.13, .09]) k.at(x, 1.35, .2405, () => lz(k, [[.02, 0], [0, .001]], { m: 'ink', n: 12 }))
  k.mirror(() => {
    flank(k, .235, [[-.8, 1.68], ...round([Z, Y], .155, -PI * .55, PI * .2, 9), [-.45, 1.74], [-.2, 1.585], [.04, 1.49], [.1, 1.42], [.11, 1.17], [-.28, 1.17], [-.36, 1.3], [-.52, 1.4], [-.76, 1.45]], .03, { b: .008 })
    k.at(0, Y, Z, () => lx(k, [[.14, .248], [.14, .266], [.112, .276], [.112, .3], [.085, .306], [.085, .318], [.05, .323], [.05, .333], [0, .334]], { n: 22 })); rivets(k, [.25, 1.69, -.44], [.25, 1.55, -.18], 5, [1, 0, 0], .009); rivets(k, [.25, 1.24, -.27], [.25, 1.4, -.44], 4, [1, 0, 0], .009)
    // the balance cylinder that takes the weight of the barrel
    turned(k, [.13, 1.5, -.45], [.13, .74, -.63], [[0, 0], [.03, 0], [.03, .1], [.056, .11], [.062, .13], [.062, .9], [.054, .95], [.03, .985], [0, 1]], { n: 16, hi: [3] })
  })
  for (const y of [1.3, .86]) { const z = lerp(-.45, -.63, (1.5 - y) / .76); k.at(0, y, z, () => box(k, .2, .05, .05, { b: .006 })) } k.at(0, 1.5, -.45, () => lx(k, [[0, -.225], [.028, -.225], [.028, .225], [0, .225]], { n: 12, m: 'metal' })); beam(k, [0, 1.36, -.57], [0, .9, -.7], .05, .016, { b: 0 })
  // left: the big hand wheel that lifts, the gear behind it, the open arc above, the guard of the toothed arc
  k.at(.48, 1.28, .08, () => diskWheel(k, .19, 4, { g: 2.6, from: PI * .18, hole: .74 }), [0, -PI / 2, 0]); turned(k, [.465, 1.28, .08], [.2, 1.28, .08], [[.026, 0], [.026, .25], [.05, .27], [.055, .32], [.055, 1]], { n: 18, hi: [3] })
  flank(k, .262, [[.06, 1.3], [.02, 1.46], [-.06, 1.59], [-.24, 1.655], [-.33, 1.6], [-.34, 1.26]], .03, { b: .006 }); rivets(k, [.279, 1.57, -.1], [.279, 1.62, -.22], 3, [1, 0, 0], .009); rivets(k, [.279, 1.5, -.13], [.279, 1.54, -.3], 3, [1, 0, 0], .009)
  k.at(0, 1.39, -.228, () => { lx(k, [[.1, .27], [.1, .295], [.094, .303], [.09, .33], [.07, .352], [.035, .36]], { n: 26, hi: [1] }); lx(k, [[.034, .355], [.034, .378], [.026, .384], [0, .384]], { n: 14, hi: [1] }) }); k.one(() => ring(8, a => nut(k, [.296, 1.39 + Math.cos(a) * .088, -.228 + Math.sin(a) * .088], [1, 0, 0], .009), .3)); k.at(.33, 1.276, 0, () => lz(k, [[0, -.41], [.036, -.41], [.041, -.4], [.041, -.3], [.034, -.29], [.034, -.11], [0, -.11]], { n: 16, hi: [1] })); k.at(.3, 1.276, -.26, () => box(k, .08, .05, .2, { b: .01 }))
  { const C = [1.5, -.035], q = (a, r) => [.335, C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r], n = 12, a0 = .95, a1 = -1.08; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n); beam(k, q(a, .3), q(b, .3), .036, .014, { up: [0, Math.cos(a), Math.sin(a)], b: 0 }) } beam(k, q(.82, .295), q(.3, .02), .034, .014, { up: [1, 0, 0], b: 0 }); beam(k, q(.95, .3), q(.9, .16), .03, .012, { up: [1, 0, 0], b: 0 }); beam(k, q(.9, .16), q(.55, .1), .03, .012, { up: [1, 0, 0], b: 0 }); k.at(0, C[0] - .01, C[1], () => lx(k, [[.045, .27], [.045, .34], [.036, .35], [0, .35]], { n: 16, hi: [1] })); stick(k, [[.34, 1.6, .05], [.33, 1.765, -.32]], .01, 'main', 6) }
  flank(k, .335, [[-.56, 1.607], [-.48, 1.525], [-.47, 1.255], [-.69, 1.255], [-.695, 1.497], [-.61, 1.607]], .01, { b: 0 }); for (const y of [1.585, 1.44]) { nut(k, [.34, y, -.56], [1, 0, 0], .013); k.at(0, y, -.56, () => lx(k, [[.014, .24], [.014, .335]], { n: 8 })) }
  // the dial box of that layer on its bracket, high at the left
  k.at(.345, 1.77, -.35, () => dials(k, .15, .19, .13, [[-.036, .0], [.036, .0]])); k.at(.335, 1.655, -.37, () => k.loft([{ y: -.16, p: rect(.05, .05, .02) }, { y: -.03, p: rect(.075, .12, .03) }, { y: .02, p: rect(.13, .15, .04) }], { m: 'main' })); stick(k, [[.335, 1.5, -.37], [.34, 1.4, -.36], [.33, 1.3, -.35]], .02, 'main', 8)
  // right: the wheel that turns the gun, its slanting shaft, a shut gear box, two aiming tubes, the second dial box on a post
  k.at(-.48, 1.16, .02, () => diskWheel(k, .11, 4, { g: 3.6, from: PI / 4 }), [0, PI / 2 + .45, 0]); turned(k, [-.47, 1.16, .02], [-.2, 1.3, .13], [[.018, 0], [.018, .3], [.027, .32], [.027, 1]], { n: 12 }); k.at(-.25, 1.3, .1, () => box(k, .1, .13, .17, { b: .015 }))
  flank(k, -.285, [[-.5, 1.44], [-.5, 1.6], [-.75, 1.6], [-.75, 1.44]], .075, { b: .012 }); k.at(-.326, 1.52, -.625, () => { box(k, .014, .13, .19, { b: .003 }); for (const [y, z] of [[.05, .08], [.05, -.08], [-.05, .08], [-.05, -.08]]) nut(k, [-.006, y, z], [-1, 0, 0], .01) })
  for (const [y, t] of [[1.475, .28], [1.56, -.2]]) { turned(k, [-.36, y + t * .1, .06], [-.36, y - t * .1, -.14], [[0, 0], [.02, 0], [.028, .02], [.028, .2], [.02, .22], [.02, .85], [.03, .87], [.03, .99], [0, 1]], { m: 'frame', n: 12, hi: [2] }) } k.at(-.3, 1.5, -.04, () => box(k, .12, .15, .09, { b: .015 })); k.at(-.28, 1.44, .02, () => box(k, .1, .07, .12, { b: .01 }))
  turned(k, [-.33, 1.44, -.02], [-.35, 1.66, -.06], [[.034, 0], [.034, .1], [.026, .12], [.026, .9], [.055, .92], [.055, 1]], { n: 14, hi: [3] }); k.at(-.35, 1.66, -.06, () => box(k, .15, .014, .16, { b: 0 })); k.at(-.355, 1.75, -.06, () => k.at(0, 0, 0, () => dials(k, .12, .17, .13, [[0, .036], [0, -.036]]), [0, -PI / 2, 0]))
  // the foot rest at the right, the small case on the pedestal at the left
  stick(k, [[-.26, 1.17, .12], [-.34, 1.16, .06], [-.48, 1.01, -.16], [-.48, .99, -.24], [-.36, .98, -.36]], .019, 'main', 8); k.at(.32, 1.11, -.2, () => { box(k, .07, .14, .17, { b: .008 }); k.at(.037, -.03, 0, () => box(k, .004, .05, .05, { b: 0 })) }); k.at(.25, 1.15, -.2, () => box(k, .1, .03, .06, { b: 0 }))
  // the fuze setter on its arm: a case with a dial window, a disc knob, a funnel for the nose of the shell, two cranks
  beam(k, [.22, 1.2, -.24], [.42, .98, -.44], .07, .06, { b: .01 }); k.at(.52, .93, -.42, () => {
    box(k, .15, .15, .19, { b: .01 }); k.at(0, .088, .01, () => box(k, .165, .03, .2, { b: .008 })); k.at(0, .1035, .02, () => { ly(k, [[.055, 0], [.055, .008], [.046, .01]], { n: 18 }); ly(k, [[.046, .008], [0, .009]], { m: 'glass', n: 16 }) }); k.at(.095, -.03, .07, () => lx(k, [[.015, -.03], [.02, 0], [.058, .012], [.06, .018], [.05, .024], [.02, .014], [0, .016]], { n: 20, hi: [3] })); k.at(.02, -.09, 0, () => box(k, .08, .04, .1, { b: .008 }))
    turned(k, [-.07, .02, -.15], [.13, .02, -.15], [[0, 0], [.07, 0], [.075, .04], [.075, .9], [.066, .97], [0, 1]], { n: 18, hi: [4] }); turned(k, [.01, .05, -.15], [.03, .23, -.1], [[.07, 0], [.066, .45], [.08, .5], [.08, .74], [.086, .76], [.086, .9], [.07, .93], [.066, 1], [.048, 1], [.044, .9]], { n: 18, hi: [3, 5] }); put(k, [.0275, .208, -.106], [.02, .18, .05], () => ly(k, [[.046, 0], [0, .001]], { m: 'ink', n: 18 }))
    beam(k, [.15, .02, -.15], [.16, -.1, -.19], .03, .02, { up: [1, 0, 0], b: 0 }); turned(k, [.13, .02, -.15], [.17, .02, -.15], [[.026, 0], [.026, .8], [0, 1]], { n: 12 }); stick(k, [[.155, -.1, -.19], [.29, -.12, -.21]], .0165, 'metal', 10); beam(k, [.165, .03, -.15], [.17, .15, -.2], .022, .012, { up: [1, 0, 0], b: 0 })
  })
}
/** The gun of the 52-K, the trunnions 0, +Z the muzzle: the cradle with its clamp and upper cylinder, the toothed arc below, and what runs back: tube, brake and breech. */
function gun52(k) {
  k.at(0, .084, 0, () => {
    // the trough below the tube with its guide strips, closed in front by a cap with the nut of the rod
    bar(k, [[-.105, -.1], [-.105, -.215], [-.06, -.28], [.06, -.28], [.105, -.215], [.105, -.1]], .15, 1.84, { b: .008 }); bar(k, [[-.125, -.085], [-.125, -.118], [.125, -.118], [.125, -.085]], .12, 1.8, { b: .004 }); bar(k, [[-.09, -.125], [-.09, -.2], [-.05, -.255], [.05, -.255], [.09, -.2], [.09, -.125]], 1.84, 1.875, { b: .006 }); k.at(0, -.185, 0, () => { lz(k, [[.055, 1.87], [.055, 1.89], [.04, 1.9], [.04, 1.93], [.02, 1.935], [0, 1.95]], { n: 6 }) }); for (const [x, y] of [[-.07, -.15], [.07, -.15], [-.045, -.235], [.045, -.235]]) nut(k, [x, y, 1.874], [0, 0, 1], .012)
    k.mirror(() => { beam(k, [.108, -.16, .3], [.108, -.16, 1.1], .008, .016, { b: 0 }); rivets(k, [.126, -.102, .35], [.126, -.102, 1.7], 6, [1, 0, 0], .007); rivets(k, [.085, -.25, .3], [.085, -.25, 1.72], 9, [1, -.8, 0], .009) })
    // the body between the trunnions, open on top for the tube
    k.mirror(() => { flank(k, .165, [[.24, -.09], ...round([.06, -.0], .155, PI * .35, -PI * .02, 4), ...round([-.03, -.0], .155, 0, -PI * .5, 5), [-.185, -.14], [-.1, -.26], [.2, -.26]], .075, { b: .012 }); k.at(0, -.084, 0, () => lx(k, [[.085, .19], [.085, .24]], { n: 20 })) }); k.at(0, -.2, .0, () => box(k, .3, .14, .36, { b: .02 })); lz(k, [[.1, -.17], [.118, -.15], [.118, .2], [.106, .24], [.09, .25]], { n: 28, hi: [1, 3] })
    // the upper cylinder in its two bands
    k.at(0, .274, 0, () => { lz(k, [[0, .05], [.05, .05], [.054, .08], [.066, .085], [.066, 1.42], [.071, 1.425], [.071, 1.49], [.066, 1.495], [.064, 1.53], [.03, 1.565], [0, 1.57]], { n: 24, hi: [5] }); ring(6, a => nut(k, [Math.cos(a) * .035, Math.sin(a) * .035, .05], [0, 0, -1], .008)); turned(k, [0, 0, .05], [0, -.01, -.2], [[.012, 0], [.012, 1]], { m: 'metal', n: 8 }); k.at(0, -.05, -.2, () => box(k, .06, .1, .05, { b: .008 })) })
    const ringTop = (r, w, z) => lz(k, [[r, z - w], [r + .012, z - w], [r + .012, z + w], [r, z + w]], { n: 26 }), clamp = (z, w) => { k.at(0, .274, 0, () => ringTop(.0655, w, z)); k.mirror(() => { beam(k, [.074, .262, z], [.1, .1, z], .012, w * 2, { up: [1, .1, 0], b: 0 }); beam(k, [.1, .11, z], [.1, -.07, z], .012, w * 2, { up: [1, 0, 0], b: 0 }); for (const e of [1, -1]) { beam(k, [.078, .25, z + e * w], [.106, .1, z + e * w], .03, .008, { b: 0 }); beam(k, [.106, .11, z + e * w], [.106, -.07, z + e * w], .03, .008, { b: 0 }) } }) }
    clamp(1.22, .05); clamp(.28, .035); k.mirror(() => { k.at(.13, -.095, 1.22, () => box(k, .05, .07, .15, { b: .006 })); for (const z of [1.16, 1.28]) nut(k, [.14, -.13, z], [0, -1, 0], .012, 'metal'); k.at(.135, -.1, .28, () => box(k, .045, .07, .1, { b: .006 })) })
  })
  // the toothed arc on its two arms
  k.one(() => { begin(k, 'main'); const R = .54, p = (a, r, x) => [x, Math.cos(a) * r, Math.sin(a) * r], N = 28, a0 = 2.62, s = 1.34 / N; for (let i = 0; i < N; i++) { const a = a0 + i * s, b = a + s / 2, c = a + s; for (const [u, v, q] of [[a, b, R], [b, c, R - .018]]) { for (const e of [1, -1]) face(k, p(u, .4, e * .018), p(v, .4, e * .018), p(v, q, e * .018), p(u, q, e * .018), [e, 0, 0]); face(k, p(u, q, -.018), p(v, q, -.018), p(v, q, .018), p(u, q, .018), [0, Math.cos(u), Math.sin(u)]) } for (const [t, e] of [[a, -1], [b, 1]]) face(k, p(t, R, -.018), p(t, R, .018), p(t, R - .018, .018), p(t, R - .018, -.018), [0, -Math.sin(t) * e, Math.cos(t) * e]) } })
  { const q = (a, r) => [Math.sin(a) * r, Math.cos(a) * r], A = Array.from({ length: 10 }, (_, i) => q(2.62 + i / 9 * 1.34, .405)); flank(k, 0, [[.12, -.14], ...A, [-.16, -.12]], .02, { b: 0 }); for (const [a, r] of [[2.62, 1], [3.96, 1]]) beam(k, [0, q(a, .5)[1], q(a, .5)[0]], [0, -.1, q(a, .1)[0]], .04, .03, { b: .004 }) }
  // left: the long handle of the loading gear
  turned(k, [.19, .085, -.11], [.215, -.065, -.39], [[0, 0], [.02, 0], [.023, .02], [.023, .88], [.03, .9], [.03, .98], [0, 1]], { m: 'frame', n: 12 }); stick(k, [[.21, -.07, -.38], [.2, -.17, -.35], [.17, -.25, -.33], [.13, -.24, -.26]], .012, 'frame', 6); k.at(.16, .08, -.1, () => box(k, .07, .05, .06, { b: .008 }))
  k.moving('recoil', [0, 0, 0], () => k.at(0, .084, 0, () => {
    lz(k, [[.086, .2], [.086, 1.26], [.083, 1.27], [.083, 1.41], [.085, 1.415], [.085, 1.425], [.083, 1.43], [.083, 1.655], [.085, 1.66], [.085, 1.67], [.083, 1.675], [.082, 2.05], [.062, 2.6], [.05, 3.69]], { n: 26, hi: [3, 8] })
    // the brake: six narrow slots one behind the other at each side
    lz(k, [[.05, 3.68], [.056, 3.685], [.058, 3.72], [.066, 3.73]], { n: 26 }); ported(k, [[.066, 3.729], [.066, 4.15], [.061, 4.178]], [0, 1, 2, 3, 4, 5].map(i => ({ z0: 3.765 + i * .064, z1: 3.8 + i * .064, at: [PI / 2, -PI / 2], w: .78, r: 0 })), .0445, { n: 22 }); lz(k, [[.061, 4.178], [.0435, 4.18], [.043, 4.1]], { n: 26 }); lz(k, [[.046, 3.74], [0, 3.741]], { m: 'ink', n: 18 })
    // the breech block, open to the back with a round hollow, the wedge inside; the lever at the right, a tray below
    bar(k, [[-.14, -.11], [.14, -.11], [.14, .14], [.1, .185], [-.1, .185], [-.14, .14]], -.46, -.17, { b: .01 }); bar(k, [[-.14, -.11], [.14, -.11], [.14, .14], [.1, .185], [.06, .185], [.06, -.005], ...round([0, -.005], .06, PI / 2, PI * 1.5, 8), [-.06, -.005], [-.06, .185], [-.1, .185], [-.14, .14]], -.55, -.458, { b: 0 }); k.at(0, .05, -.462, () => box(k, .116, .2, .006, { m: 'metal', b: 0 })); k.at(0, 0, -.4655, () => lz(k, [[0, -.001], [.02, 0]], { m: 'ink', n: 14 })); k.at(0, .195, -.3, () => box(k, .12, .03, .16, { b: .008 }))
    k.at(-.148, -.045, -.39, () => { lx(k, [[0, -.03], [.036, -.03], [.036, .01]], { n: 16 }); beam(k, [-.018, 0, 0], [-.022, .215, -.11], .034, .016, { up: [1, 0, 0], b: 0 }) }); stick(k, [[-.168, .15, -.49], [-.168, .24, -.535]], .015, 'metal', 8); k.at(0, -.14, -.33, () => box(k, .22, .05, .42, { b: .008 })); rivets(k, [.1405, .1, -.5], [.1405, -.06, -.5], 2, [1, 0, 0], .011)
  }))
  return 4.18
}
// 52-K of 1940-42 on the four-wheeled carriage ZU-8, before the shields: as the gun in the Artillery Museum in Saint Petersburg and the batteries of Leningrad in the first winter of the siege. Arms out, jacks down, the barrel stay and the drawbar standing. Plain 4BO green, no marks.
models['su-52-k-m1939'] = {
  family: 'su-52-k', real: true, paint: GREEN,
  build(rig) {
    const up = .55, [Y, Z] = T52, end = [.084, 4.18]
    roll(rig, [[.9, 1.92, .44, .22], [.9, -1.92, .44, .22]], (k, r, w) => gunWheel(k, r, w, { nuts: 6, cap: 'round' }), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage52(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => mount52(k)))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, Z, () => gun52(k), [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end[1] + Math.cos(up) * end[0]) * M, (Z + Math.cos(up) * end[1] - Math.sin(up) * end[0]) * M]] }; return { tur }
  },
}

// ================================================================ the bottle thrower of 1941 (ampulomet)
/** A glass ball of 125 mm with its melted neck on top: glass or paint slot m, the height of its middle is 0. */
export const glassBall = (k, r, m = 'glass') => { ly(k, Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + i / 10 * PI * .96; return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r] }), { m, n: 20, soft: true }); ly(k, [[r * .28, r * .95], [r * .3, r * 1.0], [r * .22, r * 1.03], [r * .12, r * 1.0], [0, r * .99]], { m, n: 12 }) }
/** The ground stand: two bent tubes with rings and with spikes that are in the ground, two plates, four slanting struts. */
function standAmp(k) {
  const y = .034, r = .015
  k.mirror(() => {
    stick(k, [[.21, y, .375], [.105, y, .135], [.082, y, .085], [.074, y, .04], [.074, y, -.04], [.082, y, -.085], [.105, y, -.135], [.21, y, -.385]], r, 'main', 12); for (const [z, e] of [[.375, 1], [-.385, -1]]) put(k, [.21, y, z], unit([.4, 0, e * .92]), () => ly(k, [[.0105, .0046], [0, .005]], { m: 'ink', n: 12 }))
    for (const [z, x] of [[.345, .197], [.2, .134], [-.2, .133], [-.35, .195]]) put(k, [x, y - r + .003, z], [0, -1, z > 0 ? -.3 : .3], () => k.loft([{ y: 0, p: rect(.006, .022) }, { y: .0225, p: rect(.005, .018) }], { m: 'main' }))
    for (const [x, z] of [[.075, 0], [.2, -.365]]) k.at(x, y - r - .006, z, () => lx(k, [[.0105, -.0022], [.0145, -.0022], [.0145, .0022], [.0105, .0022], [.0105, -.0022]], { n: 14 }), [0, .5, 0])
    for (const e of [1, -1]) turned(k, [.074, y + .006, e * .082], [.044, .125, e * .046], [[.0165, 0], [.0115, .1], [.0115, 1]], { n: 10 })
  })
  const plate = (w, l, at, hx, hz) => { k.at(0, at, 0, () => k.plate(rect(w, l, .008), .005, { b: .0012, low: true })); k.one(() => { for (const x of [hx, -hx]) for (const z of [hz, -hz]) k.at(x, at + .0052, z, () => ly(k, [[.005, 0], [0, .0004]], { m: 'ink', n: 8 })) }) }
  plate(.13, .17, .032, .05, .07); plate(.112, .122, .122, .043, .03); ly(k, [[.03, .035], [.0265, .043], [.0265, .127]], { n: 18 }); ly(k, [[.031, .127], [.031, .133], [.0265, .135], [.0265, .147], [.03, .149], [.03, .1605], [0, .161]], { n: 18, hi: [5] })
}
/** The fork that turns on the stand: a strap round the underside of the barrel, each arm with a slot open at the top. h is the height of the trunnions. */
function forkAmp(k, h) {
  k.at(0, h, 0, () => {
    bar(k, [[.078, -.018], ...round([0, -.008], .078, PI / 2, PI * 1.5, 16), [-.078, -.018], [-.07, -.018], ...round([0, -.008], .07, PI * 1.5, PI / 2, 16), [.07, -.018]].filter((_, i, a) => i === 0 || Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]) > .002), -.029, .029, { b: 0 })
    k.mirror(() => flank(k, .074, [[-.029, -.02], [-.029, .046], [-.027, .05], [-.014, .05], [-.0125, .047], [-.0125, 0], ...round([0, 0], .0125, PI * 1.5, PI / 2, 6).slice(1, -1), [.0125, 0], [.0125, .047], [.014, .05], [.027, .05], [.029, .046], [.029, -.02]], .008, { b: 0 })); ly(k, [[.0275, -.1], [.0275, -.094], [.034, -.0845]], { n: 18 })
  })
}
/** The barrel, a tube of sheet with a round end, the trunnions 0: bead and leaf sight on top, two bent handles and the small lock behind. */
function barrelAmp(k) {
  lz(k, [[.03, -.372], [.03, -.356], [.0325, -.352], [.044, -.35], [.056, -.338], [.063, -.318], [.0655, -.292], [.0655, .048], [.0645, .052], [.0645, .462], [.0665, .464], [.0665, .478], [.0635, .48], [.0625, .47], [.0625, .2]], { n: 34, hi: [13] }); lz(k, [[.0625, .2], [0, .2]], { m: 'ink', n: 24 })
  k.mirror(() => lx(k, [[.019, .06], [.0155, .066], [.0118, .067], [.0118, .088], [.0105, .09], [0, .09]], { n: 16, hi: [3] }))
  k.at(0, .0655, .468, () => box(k, .006, .014, .014, { b: .002 })); for (const x of [-.008, .008]) k.at(x, .07, .05, () => box(k, .004, .014, .012, { b: 0 })); k.at(0, .0655, .05, () => box(k, .026, .004, .02, { b: 0 }))
  // the leaf of the sight, up on its hinge: a narrow strip with five marks, a point on top
  k.at(0, .066, -.23, () => { box(k, .03, .006, .03, { b: 0 }); for (const s of [1, -1]) k.at(s * .0115, .009, -.004, () => box(k, .004, .016, .016, { b: 0 })); lx(k, [[0, -.017], [.004, -.017], [.004, .017], [0, .017]], { n: 8 }); k.at(0, .006, -.004, () => { cut(k, [[-.009, 0], [.009, 0], [.009, .115], [.003, .14], [-.003, .14], [-.009, .115]].map(([x, y]) => [x, y, 0]), [[[-.003, .02], [.003, .02], [.003, .108], [-.003, .108]].map(([x, y]) => [x, y, 0])], { th: .003, out: [0, 0, 1] }); k.one(() => { for (let i = 0; i < 5; i++) for (const s of [1, -1]) k.at(s * .0095, .03 + i * .018, -.0015, () => box(k, .004, .003, .004, { b: 0 })) }) }, [-.06, 0, 0]) })
  // the lock: a ring, a short drum with two round knobs, a trough below it, a flat catch with its bolt
  lz(k, [[0, -.43], [.022, -.43], [.0245, -.426], [.0245, -.385], [.034, -.383], [.034, -.37], [.03, -.368]], { m: 'frame', n: 20, hi: [1, 4] }); for (const [x, y] of [[.006, .008], [-.004, -.012]]) k.at(x, y, 0, () => lz(k, [[0, -.447], [.007, -.445], [.0085, -.44], [.0085, -.428]], { m: 'metal', n: 10 })); k.at(.0, .017, -.405, () => box(k, .05, .005, .045, { m: 'frame', b: 0 })); beam(k, [.027, .018, -.4], [.03, .01, -.44], .008, .005, { m: 'frame', b: 0 })
  { const A = [[-.345, -.034], [-.38, -.036], [-.43, -.037], [-.462, -.032]], W = [.024, .022, .02, .014]; k.one(() => { begin(k, 'main'); for (let i = 0; i < 3; i++) for (const [x0, y0, x1, y1] of [[-1, .006, -.4, -.004], [-.4, -.004, .4, -.004], [.4, -.004, 1, .006]]) for (const d of [0, -.0025]) { const q = (j, x, y) => [x * W[j], A[j][1] + y + d, A[j][0]]; face(k, q(i, x0, y0), q(i, x1, y1), q(i + 1, x1, y1), q(i + 1, x0, y0), [0, d ? -1 : 1, 0]) } }) } k.at(0, -.046, -.368, () => { box(k, .035, .012, .034, { b: .002 }); nut(k, [0, -.006, 0], [0, -1, 0], .006, 'metal') }); k.at(0, -.035, -.348, () => box(k, .03, .02, .02, { b: .002 }))
  k.mirror(() => stick(k, [[.026, .004, -.377], [.036, .045, -.381], [.046, .09, -.386], [.052, .122, -.4], [.055, .143, -.427], [.056, .145, -.455], [.056, .128, -.482], [.055, .1, -.494], [.053, .05, -.5], [.051, -.012, -.503]], .0112, 'main', 10))
  return .48
}
// Ampulomet of 1941 on the steel ground stand of that year, as the one in the history museum of the Moscow region and the two in the museum of Verkhnyaya Pyshma; in service until the end of 1942. Two of its glass balls and three hunting cartridges, the charges, lie ready. Plain 4BO green, no marks.
models['su-ampulomet-125'] = {
  family: 'su-ampulomet', real: true, paint: { ...GREEN, glass: '#2c5a46', trim: '#9a8a3e' },
  build(rig) {
    const up = .2, h = .245; let end = 0
    rig.add('body', null, k => real(k, () => {
      standAmp(k); k.at(-.36, .0625, -.12, () => glassBall(k, .0625), [.2, 0, .25]); k.at(-.45, .0625, .03, () => glassBall(k, .0625, 'trim'), [-.15, 0, -.3])
      for (const [x, z, a] of [[-.33, -.3, .3], [-.365, -.31, .1], [-.395, -.29, -.2]]) k.at(x, .0115, z, () => lz(k, [[0, 0], [.0115, 0], [.0115, .002], [.0103, .003], [.0103, .016]], { m: 'metal', n: 12 }), [0, a, 0]), k.at(x, .0115, z, () => lz(k, [[.0103, .016], [.0103, .064], [.008, .066], [0, .0655]], { m: 'trim', n: 12 }), [0, a, 0])
    }))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => forkAmp(k, h)))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, h, 0, () => { end = barrelAmp(k) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (h + Math.sin(up) * end) * M, Math.cos(up) * end * M]] }; return { tur }
  },
}

// ================================================================ the buried flamethrower FOG-2
/** The steel bottle of the FOG-2: two weld seams, the riser that leaves the shoulder behind and bends over to the nozzle in front, the thick powder cup under the nozzle, two handles, the pin with its ring. The seam of the shoulder is at height ys. */
export function bottleFog(k, ys = .49) {
  const R = .14, y0 = ys - .428
  ly(k, [[0, y0 - .057], [.045, y0 - .053], [.09, y0 - .039], [.122, y0 - .019], [.136, y0 - .002], [.1425, y0 + .002], [.1425, y0 + .007], [R, y0 + .01], [R, ys - .004], [.1425, ys - .002], [.1425, ys + .003], [R, ys + .006], [R, ys + .036], [.136, ys + .053], [.124, ys + .069], [.105, ys + .081], [.06, ys + .089], [0, ys + .091]], { n: 40, hi: [4, 8] })
  // the riser and the nozzle with its rings and the nut that holds the thin plate of aluminium
  pipe(k, [[0, ys + .03, -.1], [0, ys + .075, -.0955], [0, ys + .107, -.0905], [0, ys + .134, -.08], [0, ys + .158, -.064], [0, ys + .176, -.043], [0, ys + .187, -.018], [0, ys + .193, .012], [0, ys + .196, .06]], .027, 'main', 20); k.at(0, ys + .079, -.096, () => ly(k, [[.033, -.012], [.033, .0], [.027, .007]], { n: 20, hi: [1] }), [.15, 0, 0])
  k.at(0, ys + .196, .056, () => lz(k, [[.027, -.002], [.0295, 0], [.0295, .011], [.028, .012], [.028, .016], [.031, .0175], [.031, .026], [.028, .0275], [.028, .03], [.0315, .0315], [.0315, .043], [.029, .046], [.0225, .047], [.0215, .038]], { n: 24, hi: [5, 9] }), [-.05, 0, 0]); k.at(0, ys + .198, .095, () => lz(k, [[.0225, 0], [.008, .0015], [0, .0015]], { m: 'metal', n: 20 }), [-.05, 0, 0])
  // the powder cup stands on the shoulder and leans a little
  turned(k, [0, ys + .058, .0765], [0, ys + .176, .0575], [[.04, 0], [.04, .18], [.0365, .22], [.036, .96], [.034, 1], [0, 1]], { n: 24, hi: [1] })
  k.at(.0355, ys + .115, .067, () => lx(k, [[.0085, 0], [.0085, .009], [.0055, .0095], [.0055, .016], [0, .0165]], { n: 8, m: 'metal' }))
  // the handles at both sides, the pin with its nut and wire ring
  k.mirror(() => { stick(k, [[.124, ys + .012, -.061], [.1235, ys + .05, -.063], [.122, ys + .1, -.064], [.1205, ys + .112, -.057], [.1195, ys + .116, -.04], [.119, ys + .114, .025], [.1195, ys + .11, .04], [.121, ys + .1, .047], [.123, ys + .05, .058], [.124, ys + .01, .068]], .0062, 'main', 8); for (const z of [-.061, .068]) k.at(.124, ys + .012, z, () => lx(k, [[.011, -.002], [.009, .005], [0, .007]], { n: 8 })) })
  k.at(0, ys + .213, -.01, () => { ly(k, [[.0085, 0], [.0085, .024], [.0055, .025], [.0055, .034], [.0095, .035], [.0095, .043], [0, .044]], { n: 12, hi: [5] }); stick(k, [[0, .03, -.006], [.004, .03, -.03], [.016, .03, -.046], [.014, .03, -.066], [0, .03, -.074], [-.014, .03, -.066], [-.014, .03, -.046], [-.002, .03, -.03]], .0022, 'metal', 5) })
}
/** Dug-out earth in a horseshoe round a thing of radius r: its height runs from lo in front to hi behind. */
export function earthBank(k, r, lo, hi, { m = 'rubber', inner = 'panel' } = {}) {
  const N = 30, w = (i, q) => 1 + .09 * Math.sin(i * 2.4 + q * 5.1) + .07 * Math.sin(i * 5.7 + q * 2.3), A = Array.from({ length: N }, (_, i) => { const a = i / N * PI * 2, h = (lo + (hi - lo) * Math.min(1, Math.max(0, .5 - .72 * Math.cos(a))) ** .9) * w(i, 1), p = (R, y) => [Math.sin(a) * R, y, Math.cos(a) * R]; return [p(r, -.01), p(r + .012 + h * .05, h * .93), p(r + .05 * w(i, 2) + h * .12, h), p(r + .08 * w(i, 3) + h * .42, h * .6 * w(i, 4)), p(r + .13 * w(i, 5) + h * .8, h * .19 * w(i, 6)), p(r + .19 * w(i, 7) + h * 1.05, -.004)] })
  k.one(() => { for (let j = 0; j < 5; j++) { begin(k, j ? m : inner); for (let i = 0; i < N; i++) { const P = A[i], Q = A[(i + 1) % N], a = (i + .5) / N * PI * 2, n = j ? [Math.sin(a) * .6, 1, Math.cos(a) * .6] : [-Math.sin(a), .2, -Math.cos(a)]; face(k, P[j], Q[j], Q[j + 1], P[j + 1], n) } } })
  ly(k, [[r + .01, .006], [0, .007]], { m: inner, n: 20 }); k.one(() => { for (let i = 0; i < 12; i++) { const a = .7 + i * 2.39 % 4.9, h = lo + (hi - lo) * (.5 - .5 * Math.cos(a)), R = r + .2 + h * .9 + (i * .137 % .09), t = .01 + (i % 4) * .005; k.at(Math.sin(a) * R, t * .5, Math.cos(a) * R, () => k.lathe([[0, -t * .6], [t * .8, -t * .6], [t * 1.1, 0], [t * .6, t * .7], [0, t * .9]], { m, n: 5 }), [.2, i * 2, .15]) } })
}
// FOG-2 of 1942-43, as in the drawing of its manual and the green one on photographs: the earth that is thrown up round it is left low in front, so that the bottle shows; in service only the nozzle looked out. Its two firing wires run back. Plain 4BO green, no marks.
models['su-fog-2'] = {
  family: 'su-fog', real: true, paint: { ...GREEN, rubber: '#78623f', panel: '#5a482f' },
  build(rig) {
    const ys = .49
    rig.add('body', null, k => real(k, () => {
      earthBank(k, .146, .05, .3)
      for (const e of [0, .016]) stick(k, [[.05, ys + .115, .067 - e * .3], [.09, ys + .1, .05 - e], [.155, ys - .03, .01 - e], [.19 + e, .33, -.06 - e], [.235 + e, .27, -.16 - e], [.285 + e, .15, -.29 - e], [.33 + e, .055, -.41 - e], [.36 + e * 1.5, .008, -.52 - e], [.33 + e * 3, .005, -.7 + e]], .0032, 'ink', 5)
    }))
    const g = rig.add('main', null, k => real(k, () => bottleFog(k, ys))); rig.main = { ...g, mouth: [[0, (ys + .2) * M, .105 * M]] }; return {}
  },
}
