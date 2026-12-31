// The British 25-pounder on its round firing platform, ready to fire, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { ShapeUtils, Vector2 } from 'three'
import { lerp } from '../../forms.js'
import { bar, begin, bore, face, flank, round, strap, wheel17 } from './uk-gun-17pdr.js'
import { M, beam, box, brick, gunTube, handWheel, painted, panel, pipe, put, real, rivets, roll, stencil } from './rolling.js'

export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** British khaki brown of 1942 to 1944. trim: wood and rope, panel and frame: the red and the blue of the artillery sign (what is dark on this gun is rubber or ink). */
export const BROWN = { main: '#7a6e45', frame: '#33518c', trim: '#b08d58', panel: '#b03a2c', metal: '#a09d90', rubber: '#373532', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

/** A flat plate at x that looks to the side s (1 = left), with round holes right through it: its outline [[z, y]...], holes [[z, y, r]...], th thick to the inside. */
export function holed(k, x, s, outline, holes, th, { m = 'main', inner = 'rubber', n = 18 } = {}) {
  const C = holes.map(([z, y, r]) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [z + Math.cos(a) * r, y + Math.sin(a) * r] })), all = [...outline, ...C.flat()], at = ([z, y], d = 0) => [x - s * d, y, z], v = p => new Vector2(...p)
  const O = ShapeUtils.area(outline.map(v)) < 0 ? [...outline].reverse() : outline, H = C.map(c => [...c].reverse()), P = [...O, ...H.flat()], T = ShapeUtils.triangulateShape(O.map(v), H.map(h => h.map(v))), t3 = (a, b, c, N) => { const X = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]); if (X * N[0] > 0) k.tri(a, b, c, N); else k.tri(a, c, b, N) }
  k.one(() => {
    begin(k, m); for (const q of T) t3(...q.map(i => at(P[i])), [s, 0, 0])
    O.forEach((a, i) => { const b = O[(i + 1) % O.length]; face(k, at(a), at(b), at(b, th), at(a, th), [0, -(b[0] - a[0]), b[1] - a[1]]) })
    holes.forEach(([z, y], j) => C[j].forEach((a, i) => { const b = C[j][(i + 1) % n]; face(k, at(a), at(b), at(b, th), at(a, th), [0, y - (a[1] + b[1]) / 2, z - (a[0] + b[0]) / 2]) }))
    begin(k, inner); for (const q of T) t3(...q.map(i => at(P[i], th)), [-s, 0, 0])
  }); return all
}
/** The muzzle brake of the 25-pounder: a round sleeve on the end of the barrel, then a short block with flat sides, cut corners and two large round holes right through it. It starts at z on a tube of radius r. Returns where it ends. */
export function boxBrake(k, z, r = .064) {
  const l = .245, w = .08, h = .082, c = .026, a = z + .195, b = a + l, q = .078
  k.lathe([[r, z - .01], [q, z], [q, z + .15], [q * .98, z + .17], [r, a + .01]], { axis: 'z', m: 'main', n: 20, hi: [1] })
  const up = [[-w, h - c], [-w + c, h], [w - c, h], [w, h - c]], oct = [...up, ...up.map(([x, y]) => [-x, -y])]
  for (const s of [1, -1]) holed(k, s * w, s, [[a, h - c], [b, h - c], [b, c - h], [a, c - h]], [[a + l * .25, 0, .052], [a + l * .72, 0, .052]], .018)
  for (const s of [1, -1]) k.one(() => { begin(k); const p = up.map(([x, y]) => [x, y * s]); for (let i = 0; i < 3; i++) { const [q, t] = [p[i], p[i + 1]]; face(k, [q[0], q[1], a], [t[0], t[1], a], [t[0], t[1], b], [q[0], q[1], b], [q[0] + t[0], (q[1] + t[1]) * (i === 1 ? 2 : 1), 0]) } })
  k.at(0, 0, a + l * .485, () => k.lathe([[.045, -.012], [.076, -.012], [.076, .012], [.045, .012], [.045, -.012]], { axis: 'z', m: 'main', n: 16 })); bar(k, oct.map(([x, y]) => [x * .8, y * .8]), a - .05, a + .012, { b: 0, to: 1.22 })
  panel(k, [...oct.map(([x, y]) => [x, y, b])], { out: [0, 0, 1], th: .02 }); k.lathe([[.06, b + .001], [.05, b + .004]], { axis: 'z', m: 'main', n: 18, hi: [0] }); k.lathe([[.051, b + .0045], [0, b + .0045]], { axis: 'z', m: 'ink', n: 18 }); return b
}
/** The gun: a thick jacket up to a collar, a plain tube before it, the tall steel breech ring with its cut from above. The bore is y = 0, z = 0 the trunnions. end(k, z, r): what sits on the muzzle. Returns where the muzzle is. */
export function gun25(k, { end } = {}) {
  const L = end ? 1.4 : 1.59; gunTube(k, [[-.62, .104], [.52, .1], [.52, .08], [.95, .072], [L, .064], ...(end ? [] : [[L + .001, .064]])], { bore: .045, n: 22 }); let z = L; if (end) z = end(k, L, .064); else bore(k, L + .002, .064, .045)
  k.lathe([[.095, .44], [.12, .445], [.12, .51], [.102, .52], [.102, .56], [.078, .565]], { axis: 'z', m: 'main', n: 22, hi: [1, 3] }); for (const s of [1, -1]) k.at(s * .105, -.045, .48, () => box(k, .055, .11, .09, { b: .012 }))
  // the weight in front of the breech ring that came with the brake, with its bolts
  bar(k, [[-.125, -.2], [.125, -.2], [.125, .09], [.1, .115], [-.1, .115], [-.125, .09]], -.66, -.34, { b: .01 }); k.one(() => { for (const s of [1, -1]) for (const z of [-.58, -.48, -.39]) k.at(s * .124, .05, z, () => k.lathe([[.02, 0], [.02, .014 * s], [0, .016 * s]], { axis: 'x', m: 'main', n: 6 })) })
  const m = 'metal', o = [[-.15, -.26], [.15, -.26], [.15, .105], [.125, .125], [-.125, .125], [-.15, .105]]
  bar(k, o, -.74, -.62, { m, b: .01 }); bar(k, [[-.15, -.26], [.15, -.26], [.15, .105], [.125, .125], [.075, .125], [.075, .0], ...round([0, .0], .075, PI / 2, PI * 1.5, 8), [-.075, .125], [-.125, .125], [-.15, .105]], -.88, -.74, { m, b: .01 })
  k.at(0, 0, -.742, () => { k.lathe([[.05, -.006], [.066, -.006], [.066, 0]].reverse(), { axis: 'z', m: 'metal', n: 16 }); k.lathe([[0, -.009], [.052, -.009]], { axis: 'z', m: 'ink', n: 14 }) })
  k.at(0, -.17, -.884, () => { box(k, .13, .16, .012, { m: 'main', b: .003 }); k.at(.02, .02, -.014, () => k.lathe([[0, -.012], [.03, -.012], [.03, 0]], { axis: 'z', m: 'main', n: 12 })) }); k.at(.16, .01, -.86, () => k.rod(.011, .46, { axis: 'z', m: 'main', n: 6 })); for (const q of [-.8, -.62]) k.at(.158, .01, q, () => box(k, .03, .04, .04, { b: .005 }))
  pipe(k, [[-.15, -.02, -.8], [-.2, -.0, -.83], [-.21, .02, -.97]], .015); k.at(-.21, .02, -.97, () => k.lathe([[0, -.09], [.024, -.08], [.024, -.01], [0, 0]], { axis: 'z', m: 'trim', n: 8 })); return z
}
/** The cradle: a riveted trough under the barrel, deeper behind the trunnions, in front the cast head with the ends of the recoil gear. It stays when the gun runs back. */
export function cradle25(k) {
  bar(k, [[-.125, -.085], [.125, -.085], [.125, -.22], [.108, -.238], [-.108, -.238], [-.125, -.22]], -.3, 1.05, { b: .008 }); bar(k, [[-.12, -.09], [.12, -.09], [.12, -.27], [.09, -.3], [-.09, -.3], [-.12, -.27]], -.46, .1, { b: .008 }); for (const s of [1, -1]) k.at(s * .12, -.082, .3, () => box(k, .04, .018, 1.48, { b: .004 }))
  for (const s of [1, -1]) { rivets(k, [s * .125, -.106, .2], [s * .125, -.106, .99], 11, [s, 0, 0], .013); rivets(k, [s * .125, -.206, .2], [s * .125, -.206, .99], 11, [s, 0, 0], .013) } for (const x of [.05, -.05]) rivets(k, [x, -.238, .28], [x, -.238, .99], 8, [0, -1, 0], .012)
  k.at(0, -.155, 1.04, () => { bar(k, [[-.14, .075], [-.11, .1], [.11, .1], [.14, .075], [.14, -.07], [.11, -.095], [-.11, -.095], [-.14, -.07]], 0, .035, { b: .006 }); k.at(0, 0, .03, () => bar(k, [[-.115, .05], [-.085, .082], [.085, .082], [.115, .05], [.115, -.05], [.085, -.078], [-.085, -.078], [-.115, -.05]], 0, .15, { b: .02, to: .8 })) })
  for (const [x, y, r, l] of [[.0, -.13, .032, .13], [.055, -.19, .022, .05], [-.055, -.19, .022, .05]]) k.at(x, y, 1.2, () => k.lathe([[0, 0], [r, 0], [r, l * .8], [r * .7, l], [0, l]], { axis: 'z', m: 'main', n: 12, hi: [2] })); for (const s of [1, -1]) for (const y of [-.085, -.225]) k.at(s * .135, y, 1.075, () => k.lathe([[.016, -.035], [.024, -.035], [.024, .025], [.015, .035], [0, .035]], { axis: 'z', m: 'main', n: 8 }))
  pipe(k, [[-.13, -.065, .1], [-.143, -.055, .55], [-.14, -.065, 1.05]], .013); k.at(-.143, -.055, .8, () => box(k, .03, .035, .06, { b: .005 }))
}
/** The round firing platform: a flat rim with a scalloped skirt that bites into the ground, an upright flange inside it that guides the wheels, spokes and a hub. R: its radius. Its rim lies at y = h. */
export function platform25(k, { R = .97, h = .11, teeth = 12, spokes = 14 } = {}) {
  k.lathe([[R - .21, h - .02], [R - .02, h - .025], [R, h - .035], [R, h - .01], [R - .02, h], [R - .2, h]].map(([a, b]) => [a, b]), { m: 'main', n: 44, hi: [3] })
  k.lathe([[R - .225, h - .05], [R - .205, h - .05], [R - .205, h + .075], [R - .225, h + .075], [R - .225, h - .05]], { m: 'main', n: 44, hi: [2] })
  k.one(() => { begin(k); const N = teeth * 8, low = a => { const t = Math.abs((a / N * teeth) % 1 - .5) * 2; return .062 - .06 * t ** 2.6 }, p = (i, y, r) => [Math.sin(i / N * PI * 2) * r, y, Math.cos(i / N * PI * 2) * r]; for (let i = 0; i < N; i++) { const n = p(i + .5, 0, 1); face(k, p(i, low(i), R + .004), p(i + 1, low(i + 1), R + .004), p(i + 1, h - .02, R), p(i, h - .02, R), n); face(k, p(i, low(i), R - .014), p(i + 1, low(i + 1), R - .014), p(i + 1, h - .03, R - .014), p(i, h - .03, R - .014), n.map(x => -x)) } })
  k.one(() => ring(teeth, a => { for (const d of [-.035, .035]) k.at(Math.sin(a + d) * R, .068, Math.cos(a + d) * R, () => k.lathe([[.014, 0], [.012, .012], [0, .014]], { axis: 'z', m: 'main', n: 6 }), [0, a, 0]) }))
  ring(spokes, a => k.at(0, 0, 0, () => { k.at(0, h - .035, (R - .06) / 2, () => box(k, .055, .018, R - .36, { b: .003 })); k.at(.022, h - .055, (R - .06) / 2, () => brick(k, .012, .045, R - .36)) }, [0, a, 0]), PI / spokes)
  k.lathe([[.19, h - .06], [.19, h - .02], [.17, h - .012], [.075, h - .012], [.07, h + .035], [.05, h + .045], [0, h + .045]], { m: 'main', n: 28, hi: [1, 4] }); k.one(() => ring(10, a => k.at(Math.sin(a) * .14, h - .013, Math.cos(a) * .14, () => k.lathe([[.014, 0], [0, .011]], { n: 5, m: 'main' }))))
  for (const s of [1, -1]) k.at(s * .5, h + .03, -.56, () => pipe(k, [[-.06, 0, 0], [-.05, .05, .02], [.05, .05, .02], [.06, 0, 0]], .012), [0, s * -.7, 0])
}
/** The box trail: two riveted girders that run back almost level, bend down behind a padded roll and close in to the spade; a riveted plate covers them from the bend on, an arm on each side carries the platform on the march; the towing eye on its swivel. The wheels stand on y = 0; the spade reaches down to y = foot. */
export function trail25(k, { foot = 0 } = {}) {
  const Z = [.42, .0, -.43, -1.45, -1.72, -1.96, -2.27, -2.48, -2.62], hi = [.8, .748, .69, .54, .49, .41, .26, .165, .1], lo = [.5, .46, .42, .345, .305, .215, .085, .055, .04], g = foot, last = Z.length - 1
  const read = L => z => { let i = 0; while (i < last - 1 && z < Z[i + 1]) i++; return lerp(L[i], L[i + 1], (Z[i] - z) / (Z[i] - Z[i + 1])) }, up = read(hi), dn = read(lo), half = z => (z > -1.72 ? .37 : lerp(.37, .21, (-1.72 - z) / .9))
  for (const s of [1, -1]) {
    k.one(() => { begin(k); for (const [d, e] of [[.032, 1], [-.032, -1]]) for (let i = 0; i < last; i++) { const p = (j, L) => [s * (half(Z[j]) + d), L[j], Z[j]]; face(k, p(i, hi), p(i + 1, hi), p(i + 1, lo), p(i, lo), [s * e, 0, 0]) } })
    // flanges above and below, and rivets along both
    for (const L of [hi, lo]) for (let i = 0; i < last; i++) beam(k, [s * half(Z[i]), L[i], Z[i]], [s * half(Z[i + 1]), L[i + 1], Z[i + 1]], .09, .016, { b: 0 })
    for (const [a, b, n] of [[.0, -1.42, 16], [-1.54, -1.74, 3], [-1.8, -1.96, 3], [-2.04, -2.26, 4], [-2.33, -2.56, 4]]) for (const [f, d] of [[up, -.03], [dn, .03]]) if (d < 0 || b > -1.8 || a < -2.3) rivets(k, [s * (half(a) + .033), f(a) + d, a], [s * (half(b) + .033), f(b) + d, b], n, [s, 0, 0], .0125)
    // the arm for the platform with its hole, in the slope of the plate, and the rod that stays it
    const y = z => .412 + (z + 1.96) * .484, w = panel(k, [[.32, -1.96], [.5, -1.98], [.66, -2.12], [.66, -2.22], [.55, -2.34], [.27, -2.32]].map(([x, z]) => [s * x, y(z) + .012, z]), { out: [0, 1, -.3], th: .018, hi: [1, 2, 3] })
    put(k, [s * .49, y(-2.15) + .012, -2.15], w.n, () => { k.lathe([[.066, .003], [.078, .003], [.078, .008], [.066, .01]], { n: 16, m: 'main' }); k.lathe([[.067, .004], [0, .005]], { n: 16, m: 'ink' }) }); pipe(k, [[s * .4, .44, -1.68], [s * .43, .42, -1.74], [s * .655, y(-2.15) + .02, -2.15]], .015)
    // a cap on the girder, the hanger of the platform with its chain, small staples, the bar down to the pivot of the platform
    k.at(s * .37, up(-1.08) + .01, -1.08, () => { k.lathe([[.045, 0], [.062, 0], [.062, .022], [.045, .022], [.045, 0]], { n: 14, m: 'main', hi: [2] }); k.lathe([[.046, .012], [0, .012]], { n: 12, m: 'ink' }) })
    k.at(s * .42, up(-.76) - .02, -.76, () => { box(k, .05, .08, .1, { b: .006 }); k.at(s * .02, -.13, 0, () => k.lathe([[.009, -.12], [.009, .1]], { m: 'metal', n: 6 })); k.at(0, .05, 0, () => k.lathe([[0, -.05], [.022, -.05], [.022, .05], [0, .05]], { axis: 'x', m: 'main', n: 10 })) })
    if (s > 0) for (const z of [-1.2, -1.36]) for (const q of [-.06, -.12]) pipe(k, [[.4, up(z) + q, z], [.42, up(z) + q, z - .01], [.42, up(z) + q - .01, z - .08], [.4, up(z) + q - .01, z - .09]], .007, 'main', 5)
    beam(k, [s * .3, dn(-1.28) - .01, -1.28], [s * .1, .13, -.2], .045, .022, { b: 0 }); k.at(s * .32, dn(-1.28) - .01, -1.28, () => box(k, .14, .04, .06, { b: .006 }))
    k.at(s * .37, up(-1.66) + .035, -1.66, () => box(k, .06, .07, .1, { b: .006 }))
  }
  // two tubes with the cleaning staves lie along the right side
  for (const d of [0, .058]) { pipe(k, [[-.434, .535 - d, -.56], [-.434, .412 - d, -1.56]], .023, 'main', 10); } for (const [z, y] of [[-.6, .5], [-1.56, .384]]) k.at(-.432, y, z, () => box(k, .06, .15, .035, { b: .005 }))
  // the padded roll across the bend
  k.at(-.47, .588, -1.68, () => k.lathe([[0, 0], [.04, .008], [.07, .035], [.085, .08], [.085, .86], [.07, .905], [.04, .932], [0, .94]], { axis: 'x', m: 'main', n: 16, soft: true }))
  // the plate that covers the girders from the bend on, its rows of rivets and its staples
  for (const [a, b] of [[-1.86, -1.96], [-1.96, -2.27], [-2.27, -2.48], [-2.48, -2.62]]) panel(k, [[half(a), a], [half(b), b], [-half(b), b], [-half(a), a]].map(([x, z]) => [x, up(z) + .008, z]), { out: [0, 1, 0], th: .012 })
  for (const z of [-1.99, -2.25]) { const n = [0, .9, -.43]; rivets(k, [half(z) - .06, up(z) + .008, z], [.06 - half(z), up(z) + .008, z], 6, n, .0125) } for (const x of [.13, -.13]) pipe(k, [[x - .05, up(-2.1), -2.1], [x - .05, up(-2.1) + .035, -2.09], [x + .05, up(-2.1) + .035, -2.09], [x + .05, up(-2.1), -2.1]], .008, 'main', 5)
  // the spade: a wide blade that goes down and back like a plough, open behind, a lip with turned-up ends on it, handles
  const dk = .055, F = [[.24, dk, -2.18], [.4, g + .05, -2.38], [.42, g + .012, -2.47], [.38, g + .012, -2.62]]
  for (let i = 0; i < 3; i++) { const [a, b] = [F[i], F[i + 1]]; panel(k, [a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]]], { out: [0, -1, i ? 0 : .8], th: .014, hi: i === 2 ? [1] : [] }) }
  for (const s of [1, -1]) {
    panel(k, [[.24, dk, -2.18], [.4, g + .05, -2.38], [.42, g + .012, -2.47], [.38, g + .012, -2.62], [.4, dk - .02, -2.6], [.36, dk - .004, -2.4]].map(([x, y, z]) => [s * x, y, z]), { out: [s, 0, .3], th: .012 })
    panel(k, [[0, dk, -2.4], [.3, dk, -2.36], [.42, dk + .004, -2.52], [.44, dk + .02, -2.6], [.41, dk + .035, -2.7], [.2, dk + .012, -2.72], [0, dk + .006, -2.72]].map(([x, y, z]) => [s * x, y, z]), { out: [0, 1, 0], th: .016, hi: [3, 4, 5] })
    pipe(k, [[s * .25, .15, -2.36], [s * .34, .15, -2.39], [s * .36, .14, -2.6], [s * .33, .1, -2.65], [s * .32, dk + .01, -2.65]], .015)
  }
  panel(k, [[-.36, dk, -2.5], [.36, dk, -2.5], [.38, g + .014, -2.53], [-.38, g + .014, -2.53]], { out: [0, 0, -1], th: .012 })
  // the swivel with its two sockets, the arm above it and the big ring
  k.at(0, .165, -2.52, () => {
    box(k, .2, .11, .17, { b: .014 }); for (const s of [1, -1]) k.at(s * .1, .055, .0, () => { k.lathe([[.026, -.085], [.04, -.085], [.04, .085], [0, .085]], { axis: 'z', m: 'main', n: 12, hi: [1] }); k.lathe([[.028, -.08], [0, -.08]].reverse(), { axis: 'z', m: 'ink', n: 10 }) }, [.18, 0, 0])
    for (const s of [1, -1]) flank(k, s * .035, [[.06, .04], [.02, .16], [-.03, .165], [-.06, .12], [-.07, .04]], .016, { b: .003 }); k.at(0, .135, -.01, () => k.lathe([[0, -.06], [.024, -.06], [.024, .06], [0, .06]], { axis: 'x', m: 'main', n: 10 })); k.at(0, .0, -.1, () => k.lathe([[.05, .02], [.05, -.02], [.034, -.045], [0, -.045]].reverse(), { axis: 'z', m: 'main', n: 12 }))
    k.at(0, -.012, -.2, () => k.lathe(Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI * 2; return [.07 + Math.cos(a) * .022, Math.sin(a) * .022] }), { m: 'metal', n: 22 }), [-.12, 0, 0])
  })
}
/** The carriage in front of it: the axle, the riveted side plates that carry the trunnions, the round seat of the layer, the brake levers. bore: the height of the trunnions. */
export function saddle25(k, { T = .1, Y = 1.04 } = {}) {
  k.at(-.78, .46, 0, () => k.rod(.062, 1.56, { axis: 'x', m: 'main', n: 14 })); k.at(-.3, .46, 0, () => k.lathe([[0, 0], [.1, 0], [.12, .03], [.12, .57], [.1, .6], [0, .6]], { axis: 'x', m: 'main', n: 16, hi: [1, 3] })); for (const s of [1, -1]) k.at(s * .7, .46, 0, () => k.lathe([[0, -.05], [.11, -.05], [.12, -.03], [.12, .05], [0, .05]], { axis: 'x', m: 'main', n: 16, hi: [2] }))
  for (const s of [1, -1]) {
    flank(k, s * .3, [[.44, .44], [.4, .72], [.2, 1.04], [T + .09, Y + .05], [T - .07, Y + .06], [-.02, 1.0], [-.26, .93], [-.35, .82], [-.35, .62], [-.2, .56], [.1, .38], [.34, .38]], .06, { b: .01 }); k.at(s * .32, Y, T, () => k.lathe([[0, 0], [.08, 0], [.08, .055], [.055, .07], [.05, .05], [0, .05]].map(([r, x]) => [r, s * x]), { axis: 'x', m: 'main', n: 16 }))
    rivets(k, [s * .332, .5, .4], [s * .332, .7, .37], 4, [s, 0, 0], .012); rivets(k, [s * .332, .76, .33], [s * .332, .98, .2], 4, [s, 0, 0], .012); rivets(k, [s * .332, .94, -.04], [s * .332, .885, -.24], 4, [s, 0, 0], .012); rivets(k, [s * .332, .8, -.32], [s * .332, .8, .2], 6, [s, 0, 0], .012); beam(k, [s * .3, .42, .3], [s * .3, .6, .48], .06, .04); for (const y of [.55, .72]) k.at(s * .38, y, -.1, () => box(k, .12, .03, .2, { b: .006 }))
  }
  k.at(0, .62, .36, () => box(k, .56, .05, .1, { b: .01 })); beam(k, [0, .36, 0], [0, .2, 0], .07, .07); for (const s of [1, -1]) beam(k, [s * .3, .44, -.1], [s * .06, .17, -.02], .045, .03)
  // the shackle in front, seen in the wedge of the shield
  k.at(0, .6, .43, () => { box(k, .08, .07, .06, { b: .008 }); k.at(0, .0, .035, () => k.rod(.018, .1, { axis: 'z', m: 'main', n: 8 }), [0, 0, 0]); pipe(k, [[-.035, 0, .06], [-.045, -.05, .065], [-.03, -.095, .07], [.03, -.095, .07], [.045, -.05, .065], [.035, 0, .06]], .012, 'metal', 6) })
  // the seat at the left, the levers of the wheel brakes at the right
  k.at(.6, .69, -.56, () => { k.lathe([[.15, 0], [.165, .012], [.165, .03], [.14, .04], [0, .036]], { m: 'trim', n: 22, hi: [2] }); k.lathe([[.022, -.2], [.022, 0]], { m: 'main', n: 10 }) }); beam(k, [.4, .55, -.45], [.62, .55, -.57], .05, .04); beam(k, [.4, .7, -.4], [.6, .56, -.56], .025, .025)
  for (const [z, a] of [[-.36, -.35], [-.44, -.6]]) k.at(-.5, .62, z, () => { k.lathe([[.014, 0], [.012, .36], [0, .36]], { m: 'main', n: 6 }); k.at(0, .34, 0, () => k.lathe([[.012, 0], [.022, .02], [.02, .09], [0, .1]], { m: 'rubber', n: 8 })) }, [a, 0, 0]); k.at(-.45, .62, -.4, () => box(k, .16, .06, .18, { b: .01 }))
}
/** The shield: one flat plate that leans back, a hinged strip along its top with a dip in the middle, a step in on each side, a wedge cut out below; the arched window and the wedge-shaped hood of the sight at its left. Returns { on(x, y): the place on it, n }. */
export function shield25(k) {
  const z = y => .5 - (y - .5) * .4, n = [0, .37, .93], p = (x, y, d = 0) => [x, y + d * .37, z(y) + d * .93], on = (x, y) => p(x, y, .001), hinge = 1.47, slot = [[.17, .86], [.155, 1.12], ...round([0, 1.12], .155, PI / 2, -PI / 2, 8), [-.17, .86]]
  // the plate is made of a left and a right half around the slot of the gun, joined above and below it
  const half = s => [[0, hinge], [.94, hinge], [.975, 1.0], [.97, .975], [.905, .965], [.9, .5], [.87, .47], [.25, .5], [.1, .74], [0, .74], [0, .86], [.17, .86], [.155, 1.12], [.11, 1.23], [0, 1.275]].map(([x, y]) => p(s * x, y))
  let id; for (const s of [1, -1]) { const q = panel(k, half(s), { out: n, th: .014, hi: [1, 2, 4] }); if (s < 0) id = q.id }
  panel(k, [[.935, hinge + .008], [.915, 1.63], [.89, 1.65], [.19, 1.65], [.17, 1.63], [.12, 1.63], [.09, 1.6], [-.09, 1.6], [-.12, 1.63], [-.17, 1.63], [-.19, 1.65], [-.89, 1.65], [-.915, 1.63], [-.935, hinge + .008]].map(([x, y]) => p(x, y)), { out: n, th: .014, hi: [1, 2, 3, 6, 10, 11] })
  for (const [x, w] of [[-.88, .09], [-.4, .08], [0, .08], [.4, .08], [.88, .09]]) { put(k, on(x, hinge + .004), n, () => { k.at(-w / 2, .008, 0, () => k.rod(.013, w, { axis: 'x', m: 'main', n: 6 })) }); rivets(k, on(x - .02, hinge + .05), on(x + .02, hinge + .05), 2, n, .012); rivets(k, on(x - .02, hinge - .045), on(x + .02, hinge - .045), 2, n, .012) }
  for (const s of [1, -1]) { for (const [a, b, c] of [[[.86, 1.4], [.87, 1.27], 2], [[.84, .9], [.84, .55], 4], [[.26, .8], [.55, .8], 4], [[.3, .6], [.42, .52], 2], [[.22, 1.36], [.5, 1.38], 4], [[.24, 1.0], [.24, .88], 2], [[.6, .72], [.6, .58], 3]]) rivets(k, on(s * a[0], a[1]), on(s * b[0], b[1]), c, n, .013)
    // eyes and hooks for the ropes, the triangular brackets along the hinge
    put(k, on(s * .43, 1.42), n, () => { k.one(() => { for (const x of [-.035, .035]) k.at(x, .035, .01, () => box(k, .01, .07, .08, { b: 0 })) }); k.at(0, .06, .02, () => box(k, .07, .012, .05, { b: 0 })) }); for (const [x, y] of [[.72, 1.3], [.78, 1.3], [.62, .82], [.68, .78]]) put(k, on(s * x, y), n, () => pipe(k, [[0, 0, -.035], [0, .025, -.03], [0, .025, .03], [0, 0, .035]], .008, 'main', 5)) }
  // the arched window of the sight and the hood beside it
  put(k, on(.36, 1.27), n, () => { const w = [[-.055, -.12], [.055, -.12], [.055, .05], ...round([0, .05], .055, PI / 2, -PI / 2, 6), [-.055, .05]]; k.plate(w, .003, { m: 'ink', b: 0 }) }); k.at(...p(.225, 1.23, .01), () => { k.one(() => prismWedge(k)) })
  return { on, n, z, id }
}
/** The hood: high and thick below, thin above. */
const prismWedge = k => { flank(k, 0, [[-.01, -.09], [.13, -.06], [.12, .03], [.02, .12], [-.03, .12]], .1, { b: .006 }) }
/** What hangs on the shield: the tow rope with its chain, the numbered aiming post, a shovel, the red and blue sign of the battery with its letter. */
export function kit25(k, { on, n, id }) {
  const m = 'trim', rope = [[-.56, 1.38], [-.6, 1.36], [-.63, 1.2], [-.62, .9], [-.6, .62], [-.54, .52]], mirrored = rope.map(([x, y]) => [-1.08 - x, y]), at = (x, y, d) => on(x, y).map((v, i) => v + n[i] * d)
  for (const [q, d] of [[0, .035], [.045, .05], [.085, .036]]) for (const [P, s] of [[rope, 1], [mirrored, -1]]) pipe(k, P.map(([x, y], i) => at(x + s * q * (i && i < 5 ? 1 : .5), y - q * .6 * (i < 2 ? 1 : 0), d)), .021, m, 6); put(k, at(-.54, 1.0, .06), n, () => box(k, .2, .05, .045, { m, b: .01 })); k.one(() => { for (let i = 0; i < 9; i++) k.at(...at(-.54, 1.3 - i * .034, .075), () => k.lathe([[.01, -.007], [.021, -.007], [.021, .007], [.01, .007], [.01, -.007]], { axis: i % 2 ? 'x' : 'z', m: 'ink', n: 8 })) })
  // the aiming post lies across, above the wedge: black with white figures
  const A = at(-.33, .81, .075), B = at(.68, .81, .075); beam(k, A, B, .024, .024, { m: 'ink', b: 0 }); put(k, at(.2, .81, .08), n, () => { box(k, .56, .04, .085, { m: 'ink', b: .004 }); const id = k.piece; for (let i = 0; i < 6; i++) k.at(.225 - i * .09, .024, 0, () => stencil(k, String(i + 1), .066, { on: id })) }); for (const x of [-.25, .6]) put(k, on(x, .8), n, () => box(k, .03, .12, .09, { b: .006 }))
  put(k, on(-.8, 1.12), n, () => painted(k, id, () => { for (const [x, z, w, l, c] of [[0, 0, .2, .2, 'frame'], [-.05, .05, .1, .1, 'panel']]) k.at(x, .002 + (c === 'panel' ? .003 : 0), z, () => k.plate([[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], .002, { m: c, b: 0 })) })); put(k, at(-.8, 1.12, .006), n, () => stencil(k, 'A', .12, { on: id }))
}
/** Behind the shield, at the left: the plate of the range scale with its silver cone, the dial sight above it, two hand wheels, the rack; stays that hold the shield. */
export function layer25(k, { T = .1, Y = 1.04 } = {}) {
  flank(k, .39, [[T - .02, Y + .14], [T - .1, Y + .2], [T - .3, Y + .2], [T - .36, Y + .1], [T - .36, Y - .04], [T - .12, Y - .04]], .035, { b: .006 }); k.at(.41, Y + .15, T - .24, () => k.lathe([[.098, 0], [.1, .012], [.03, .19], [.022, .2], [0, .2]], { axis: 'x', m: 'metal', n: 20, hi: [0] })); k.at(.52, Y + .06, T - .25, () => box(k, .2, .02, .035, { m: 'metal', b: .004 }))
  k.at(.38, Y + .27, T - .2, () => { box(k, .05, .16, .22, { b: .01 }); k.at(.01, .12, -.02, () => { k.lathe([[.03, -.05], [.022, -.02], [.022, 0]], { m: 'main', n: 10 }); k.lathe([[.034, 0], [.034, .07], [.045, .08], [.045, .13], [.03, .14], [0, .14]], { m: 'main', n: 12, hi: [2] }); k.at(0, .045, -.03, () => k.lathe([[0, -.09], [.024, -.09], [.02, 0]], { axis: 'z', m: 'rubber', n: 10 })); k.at(0, .105, .045, () => k.lathe([[.018, 0], [0, .002]], { axis: 'z', m: 'glass', n: 10 })) }) }); for (const s of [1, -1]) beam(k, [.38, Y + .22, T - .06], [.36 + s * .0, Y + .26, .2], .03, .03)
  put(k, [.45, .88, -.36], [.25, .15, -1], () => handWheel(k, .1, 'main')); put(k, [.47, .76, -.24], [1, .1, -.3], () => handWheel(k, .1, 'metal')); pipe(k, [[.44, .88, -.28], [.4, .9, -.12]], .02); k.at(.38, .9, -.14, () => box(k, .1, .1, .16, { b: .012 })); k.at(.2, .92, -.3, () => box(k, .04, .3, .07, { m: 'metal', b: .006 }), [.2, 0, 0])
  for (const s of [1, -1]) { strap(k, [s * .33, .72, .3], [s * .8, .66, .4], .05, .016); strap(k, [s * .33, .98, .16], [s * .7, 1.28, .16], .05, .016); k.at(s * .78, 1.22, .13, () => box(k, .15, .2, .07, { m: 'rubber', b: .014 })) }
}
/** All that turns on the platform, from its parts. brake: with the muzzle brake of 1943. up: how far the gun looks up. */
export function build25(rig, { brake = true, up = .26, h = .11 } = {}) {
  const T = .1, Y = 1.17, y = Y - .13, tur = rig.node(null, [0, 0, 0]), lift = rig.node(tur, [0, h * M, 0])
  roll(rig, [[.89, 0, .46, .235]], wheel17, { steer: 99, node: lift }); rig.add('body', null, k => real(k, () => platform25(k, { h })))
  rig.add('body', lift, k => real(k, () => { trail25(k, { foot: -h + .012 }); saddle25(k, { T, Y: y }) })); rig.add('turret', lift, k => real(k, () => { k.at(0, .06, 0, () => kit25(k, shield25(k))); layer25(k, { T, Y: y }) })); let end = 0
  const g = rig.add('main', lift, k => real(k, () => k.at(0, y, T, () => k.at(0, .13, 0, () => { cradle25(k); k.moving('recoil', [0, 0, 0], () => { end = gun25(k, { end: brake ? boxBrake : undefined }) }) }), [-up, 0, 0]))), c = Math.cos(up), s = Math.sin(up)
  rig.main = { ...g, mouth: [[0, (y + .13 * c + end * s) * M, (T - .13 * s + end * c) * M]] }; return { tur }
}

// 25-pounder: a short thick gun with a block of a muzzle brake over a deep riveted cradle, one wide flat shield with a hinged strip above and a wedge cut out below, a riveted box trail that bends down to one great spade, and the round spoked platform under its wheels: the whole gun turns on it.
models['uk-gun-25pdr'] = { family: 'uk-gun-25pdr', real: true, paint: BROWN, paints: { ca: { main: '#6a6e48' } }, build: rig => build25(rig) }
