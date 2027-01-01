// The British 25-pounder on its round firing platform, ready to fire, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { ShapeUtils, Vector2 } from 'three'
import { lerp } from '../../forms.js'
import { bar, begin, bore, face, flank, round, wheel17 } from './uk-gun-17pdr.js'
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
export function platform25(k, { R = 1.02, h = .11, teeth = 12, spokes = 14 } = {}) {
  k.lathe([[R - .21, h - .02], [R - .02, h - .025], [R, h - .035], [R, h - .01], [R - .02, h], [R - .2, h]].map(([a, b]) => [a, b]), { m: 'main', n: 44, hi: [3] })
  k.lathe([[R - .225, h - .05], [R - .205, h - .05], [R - .205, h + .075], [R - .225, h + .075], [R - .225, h - .05]], { m: 'main', n: 44, hi: [2] })
  k.one(() => { begin(k); const N = teeth * 8, low = a => { const t = Math.abs((a / N * teeth) % 1 - .5) * 2; return .062 - .06 * t ** 2.6 }, p = (i, y, r) => [Math.sin(i / N * PI * 2) * r, y, Math.cos(i / N * PI * 2) * r]; for (let i = 0; i < N; i++) { const n = p(i + .5, 0, 1); face(k, p(i, low(i), R + .004), p(i + 1, low(i + 1), R + .004), p(i + 1, h - .02, R), p(i, h - .02, R), n); face(k, p(i, low(i), R - .014), p(i + 1, low(i + 1), R - .014), p(i + 1, h - .03, R - .014), p(i, h - .03, R - .014), n.map(x => -x)) } })
  k.one(() => ring(teeth, a => { for (const d of [-.035, .035]) k.at(Math.sin(a + d) * R, .068, Math.cos(a + d) * R, () => k.lathe([[.014, 0], [.012, .012], [0, .014]], { axis: 'z', m: 'main', n: 6 }), [0, a, 0]) }))
  ring(spokes, a => k.at(0, 0, 0, () => { k.at(0, h - .035, (R - .06) / 2, () => box(k, .055, .018, R - .36, { b: .003 })); k.at(.022, h - .055, (R - .06) / 2, () => brick(k, .012, .045, R - .36)) }, [0, a, 0]), PI / spokes)
  k.lathe([[.19, h - .06], [.19, h - .02], [.17, h - .012], [.075, h - .012], [.07, h + .035], [.05, h + .045], [0, h + .045]], { m: 'main', n: 28, hi: [1, 4] }); k.one(() => ring(10, a => k.at(Math.sin(a) * .14, h - .013, Math.cos(a) * .14, () => k.lathe([[.014, 0], [0, .011]], { n: 5, m: 'main' }))))
  for (const s of [1, -1]) k.at(s * .5, h + .03, -.56, () => pipe(k, [[-.06, 0, 0], [-.05, .05, .02], [.05, .05, .02], [.06, 0, 0]], .012), [0, s * -.7, 0])
}
/** A flat plate with holes of any outline right through it: O and every cut are lists of [x, y], at(x, y, d) gives the place on it (d out of its face), n the way it looks. Returns its number, for stencil(). */
function cutPlate(k, O, cuts, at, n, th, { m = 'main', inner = m } = {}) {
  const v = p => new Vector2(...p), way = (p, s) => (Math.sign(ShapeUtils.area(p.map(v))) === s ? p : [...p].reverse()), A = way(O, 1), C = cuts.map(c => way(c, -1)), P = [...A, ...C.flat()], T = ShapeUtils.triangulateShape(A.map(v), C.map(c => c.map(v)))
  const t3 = (a, b, c, N) => { const u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]), x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (x[0] * N[0] + x[1] * N[1] + x[2] * N[2] < 0) k.tri(a, c, b, N); else k.tri(a, b, c, N) }
  k.one(() => {
    begin(k, m); for (const q of T) t3(...q.map(i => at(...P[i], 0)), n)
    for (const c of [A, ...C]) c.forEach((a, i) => { const b = c[(i + 1) % c.length], o = at(0, 0, 0), e = at(b[1] - a[1], a[0] - b[0], 0).map((q, j) => q - o[j]); face(k, at(...a, 0), at(...b, 0), at(...b, -th), at(...a, -th), e) })
    begin(k, inner); for (const q of T) t3(...q.map(i => at(...P[i], -th)), n.map(x => -x))
  }); return k.piece
}
/** The box trail: two riveted girders that fall a little to the rear, bend down behind a padded roll and close in to the spade; a riveted plate covers them from the bend on, an arm on each side carries the platform on the march; the towing eye on its swivel. The wheels stand on y = 0; the spade reaches down to y = foot. */
export function trail25(k, { foot = 0 } = {}) {
  const Z = [.33, .0, -.5, -1.0, -1.5, -1.8, -1.99, -2.27, -2.48, -2.62], hi = [.815, .81, .785, .737, .69, .672, .622, .505, .435, .385], lo = [.56, .55, .542, .528, .51, .497, .435, .345, .28, .24], g = foot, last = Z.length - 1
  const read = L => z => { let i = 0; while (i < last - 1 && z < Z[i + 1]) i++; return lerp(L[i], L[i + 1], (Z[i] - z) / (Z[i] - Z[i + 1])) }, up = read(hi), dn = read(lo), half = z => (z > -1.75 ? .37 : lerp(.37, .21, (-1.75 - z) / .87))
  for (const s of [1, -1]) {
    k.one(() => { begin(k); for (const [d, e] of [[.032, 1], [-.032, -1]]) for (let i = 0; i < last; i++) { const p = (j, L) => [s * (half(Z[j]) + d), L[j], Z[j]]; face(k, p(i, hi), p(i + 1, hi), p(i + 1, lo), p(i, lo), [s * e, 0, 0]) } })
    // flanges above and below, and rivets along both
    for (const L of [hi, lo]) for (let i = 0; i < last; i++) beam(k, [s * half(Z[i]), L[i], Z[i]], [s * half(Z[i + 1]), L[i + 1], Z[i + 1]], .09, .016, { b: 0 })
    for (const [a, b, n] of [[.0, -.47, 6], [-.55, -.95, 5], [-1.05, -1.45, 5], [-1.55, -1.75, 3], [-1.85, -1.95, 2], [-2.04, -2.26, 4], [-2.33, -2.56, 4]]) for (const [f, d] of [[up, -.03], [dn, .03]]) if (d < 0 || b > -1.96 || a < -2.3) rivets(k, [s * (half(a) + .033), f(a) + d, a], [s * (half(b) + .033), f(b) + d, b], n, [s, 0, 0], .0125)
    // the arm for the platform with its hole, in the slope of the plate, and the rod that stays it
    const y = z => .63 + (z + 1.96) * .4, w = panel(k, [[.32, -1.97], [.5, -1.99], [.66, -2.12], [.66, -2.22], [.55, -2.34], [.27, -2.32]].map(([x, z]) => [s * x, y(z) + .012, z]), { out: [0, 1, -.3], th: .018, hi: [1, 2, 3] })
    put(k, [s * .49, y(-2.15) + .012, -2.15], w.n, () => { k.lathe([[.066, .003], [.078, .003], [.078, .008], [.066, .01]], { n: 16, m: 'main' }); k.lathe([[.067, .004], [0, .005]], { n: 16, m: 'ink' }) }); pipe(k, [[s * .405, .585, -1.7], [s * .43, .575, -1.77], [s * .645, y(-2.15) - .012, -2.15]], .015)
    // the hanger of the platform with its chain, the bar down to the pivot of the platform
    k.at(s * .425, up(-1.41) - .05, -1.41, () => { box(k, .06, .12, .09, { b: .006 }); k.at(0, .06, 0, () => k.lathe([[0, -.05], [.022, -.05], [.022, .05], [0, .05]], { axis: 'x', m: 'main', n: 10 })); for (let i = 0; i < 7; i++) k.at(s * .025, -.08 - i * .032, 0, () => k.lathe([[.009, -.006], [.019, -.006], [.019, .006], [.009, .006], [.009, -.006]], { axis: i % 2 ? 'x' : 'z', m: 'metal', n: 8 })); k.at(s * .025, -.325, 0, () => k.lathe([[.018, -.006], [.03, -.006], [.03, .006], [.018, .006], [.018, -.006]], { axis: 'x', m: 'metal', n: 12 })) })
    beam(k, [s * .3, dn(-1.28) - .02, -1.28], [s * .1, .13, -.2], .045, .022, { b: 0 }); k.at(s * .33, dn(-1.28) - .015, -1.28, () => box(k, .14, .04, .06, { b: .006 }));
  }
  // a ring on the left girder, small staples beside it
  k.at(.42, up(-1.53) - .005, -1.53, () => { k.lathe([[.045, 0], [.062, 0], [.062, .022], [.045, .022], [.045, 0]], { n: 14, m: 'main', hi: [2] }); k.lathe([[.046, .012], [0, .012]], { n: 12, m: 'ink' }) }); for (const q of [-.07, -.125]) pipe(k, [[.4, up(-1.64) + q, -1.6], [.422, up(-1.64) + q, -1.61], [.422, up(-1.64) + q, -1.68], [.4, up(-1.64) + q, -1.69]], .007, 'main', 5)
  // two tubes with the cleaning staves lie along the right side
  for (const d of [0, .058]) { pipe(k, [[-.434, .71 - d, -.66], [-.434, .645 - d, -1.34]], .023, 'main', 10); } for (const [z, y] of [[-.72, .675], [-1.28, .622]]) k.at(-.432, y, z, () => box(k, .06, .15, .035, { b: .005 }))
  // the padded roll across the bend
  k.at(-.345, up(-1.94) + .045, -1.94, () => k.lathe([[0, 0], [.035, .006], [.064, .032], [.085, .1], [.085, .59], [.064, .658], [.035, .684], [0, .69]], { axis: 'x', m: 'main', n: 16, soft: true }))
  // the plate that covers the girders from the bend on, its rows of rivets and its staples
  for (const [a, b] of [[-1.88, -1.99], [-1.99, -2.27], [-2.27, -2.48], [-2.48, -2.62]]) panel(k, [[half(a), a], [half(b), b], [-half(b), b], [-half(a), a]].map(([x, z]) => [x, up(z) + .008, z]), { out: [0, 1, 0], th: .012 })
  for (const z of [-2.09, -2.25]) { const n = [0, .93, -.37]; rivets(k, [half(z) - .06, up(z) + .008, z], [.06 - half(z), up(z) + .008, z], 6, n, .0125) } for (const x of [.11, -.11]) pipe(k, [[x - .05, up(-2.16), -2.16], [x - .05, up(-2.16) + .035, -2.15], [x + .05, up(-2.16) + .035, -2.15], [x + .05, up(-2.16), -2.16]], .008, 'main', 5)
  // the spade: a wide blade that slopes from under the girders down and back into the ground, open behind, cheeks at its ends, above it a wing on each side with a lip and a handle
  panel(k, [[.25, .35, -2.26], [.41, g + .05, -2.61], [-.41, g + .05, -2.61], [-.25, .35, -2.26]], { out: [0, -1, 1], th: .016 }); panel(k, [[.41, g + .05, -2.61], [.42, g + .012, -2.67], [-.42, g + .012, -2.67], [-.41, g + .05, -2.61]], { out: [0, -1, .6], th: .016, hi: [1] }); panel(k, [[.23, .34, -2.28], [.2, .235, -2.63], [-.2, .235, -2.63], [-.23, .34, -2.28]], { out: [0, -1, 0], th: .012 }); panel(k, [[.24, .395, -2.63], [.24, .23, -2.63], [-.24, .23, -2.63], [-.24, .395, -2.63]], { out: [0, 0, -1], th: .014 })
  for (const s of [1, -1]) {
    panel(k, [[.36, .235, -2.42], [.4, g + .05, -2.6], [.41, g + .012, -2.67], [.4, .03, -2.75], [.4, .225, -2.72]].map(([x, y, z]) => [s * x, y, z]), { out: [s, 0, 0], th: .014 })
    panel(k, [[.2, .345, -2.25], [.28, .33, -2.25], [.43, .235, -2.47], [.455, .22, -2.6], [.42, .23, -2.75], [.2, .245, -2.76]].map(([x, y, z]) => [s * x, y, z]), { out: [0, 1, 0], th: .014, hi: [1, 2, 3] }); rivets(k, [s * .3, .318, -2.32], [s * .32, .262, -2.66], 5, [s * .4, .9, 0], .012)
    pipe(k, [[s * .35, .285, -2.38], [s * .365, .335, -2.42], [s * .36, .33, -2.58], [s * .27, .345, -2.65]], .014)
  }
  // the swivel with its two sockets, the arm above it and the big ring
  k.at(0, .44, -2.52, () => {
    box(k, .2, .11, .17, { b: .014 }); for (const s of [1, -1]) k.at(s * .1, .055, .0, () => { k.lathe([[.026, -.085], [.04, -.085], [.04, .085], [0, .085]], { axis: 'z', m: 'main', n: 12, hi: [1] }); k.lathe([[.028, -.08], [0, -.08]].reverse(), { axis: 'z', m: 'ink', n: 10 }) }, [.18, 0, 0])
    for (const s of [1, -1]) flank(k, s * .035, [[.06, .04], [.02, .16], [-.03, .165], [-.06, .12], [-.07, .04]], .016, { b: .003 }); k.at(0, .135, -.01, () => k.lathe([[0, -.06], [.024, -.06], [.024, .06], [0, .06]], { axis: 'x', m: 'main', n: 10 })); k.at(0, .0, -.1, () => k.lathe([[.05, .02], [.05, -.02], [.034, -.045], [0, -.045]].reverse(), { axis: 'z', m: 'main', n: 12 }))
    k.at(0, -.012, -.2, () => k.lathe(Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI * 2; return [.07 + Math.cos(a) * .022, Math.sin(a) * .022] }), { m: 'metal', n: 22 }), [-.12, 0, 0])
  })
}
/** The carriage in front of it: the axle, the riveted side plates on the girders that carry the trunnions, the round seat of the layer behind the left wheel, the brake levers. Y, T: the height of the trunnions over the foot of the wheels, and how far they lie before the axle. */
export function saddle25(k, { T = .14, Y = 1.17 } = {}) {
  k.at(-.8, .46, 0, () => k.rod(.062, 1.6, { axis: 'x', m: 'main', n: 14 })); k.at(-.3, .46, 0, () => k.lathe([[0, 0], [.1, 0], [.12, .03], [.12, .57], [.1, .6], [0, .6]], { axis: 'x', m: 'main', n: 16, hi: [1, 3] })); for (const s of [1, -1]) k.at(s * .72, .46, 0, () => k.lathe([[0, -.05], [.11, -.05], [.12, -.03], [.12, .05], [0, .05]], { axis: 'x', m: 'main', n: 16, hi: [2] }))
  for (const s of [1, -1]) {
    flank(k, s * .372, [[.325, .6], [.325, 1.06], [T + .15, Y + .01], [T + .07, Y + .08], [T - .05, Y + .08], [T - .14, Y + .045], [-.21, 1.1], [-.4, 1.01], [-.45, .93], [-.45, .79], [-.2, .66], [.0, .5], [.2, .5]], .05, { b: .01 }); k.at(s * .395, Y, T, () => k.lathe([[0, 0], [.068, 0], [.068, .03], [.06, .04], [.042, .04], [.04, .012], [0, .012]].map(([r, x]) => [r, s * x]), { axis: 'x', m: 'main', n: 18, hi: [2] })); k.at(s * .36, Y, T, () => k.rod(.045, -s * .24, { axis: 'x', m: 'main', n: 12 }))
    // the slanting rib, the rows of rivets
    for (const [a, b] of [[[.285, 1.16], [.125, .83]], [[.125, .83], [.125, .6]]]) beam(k, [s * .405, a[1], a[0]], [s * .405, b[1], b[0]], .022, .03, { up: [0, 0, 1], b: 0 })
    for (const [a, b, c] of [[[.295, .66], [.295, 1.02], 6], [[T - .08, Y + .05], [-.22, 1.065], 5], [[-.25, 1.045], [-.4, .97], 3], [[.07, .84], [-.4, .835], 7]]) rivets(k, [s * .398, a[1], a[0]], [s * .398, b[1], b[0]], c, [s, 0, 0], .012); k.one(() => { for (let i = 0; i < 6; i++) { const a = PI * (.55 + i * .18); put(k, [s * .398, Y + Math.cos(a) * .1, T - Math.sin(a) * .1], [s, 0, 0], () => k.lathe([[.012, 0], [0, .009]], { n: 5, m: 'main' })) } })
  }
  k.at(0, .7, .27, () => box(k, .7, .2, .03, { b: .006 })); beam(k, [0, .36, 0], [0, .2, 0], .07, .07); for (const s of [1, -1]) beam(k, [s * .3, .44, -.1], [s * .06, .17, -.02], .045, .03)
  // the shackle in front, seen in the wedge of the shield
  k.at(0, .775, .33, () => { box(k, .1, .07, .12, { b: .008 }); k.at(0, .0, .055, () => k.rod(.018, .05, { axis: 'z', m: 'main', n: 8 })); pipe(k, [[-.035, 0, .08], [-.045, -.05, .085], [-.03, -.095, .09], [.03, -.095, .09], [.045, -.05, .085], [.035, 0, .08]], .012, 'metal', 6) })
  // the seat at the left on its post and arm, with the bent plate that guards the knee; the levers of the wheel brakes at the right
  k.at(.6, .712, -.75, () => { k.lathe([[.135, 0], [.15, .012], [.15, .03], [.125, .04], [0, .036]], { m: 'trim', n: 22, hi: [2] }); k.lathe([[.022, -.26], [.022, 0]], { m: 'main', n: 10 }); k.lathe([[.034, -.25], [.034, -.17]], { m: 'main', n: 10 }); k.lathe([[.034, -.17], [.022, -.165]], { m: 'main', n: 10 }) }); beam(k, [.6, .48, -.72], [.36, .5, -1.02], .03, .05); beam(k, [.6, .48, -.72], [.4, .5, -.42], .03, .05)
  panel(k, [[.405, .76, -.52], [.52, .745, -.5], [.55, .62, -.53], [.405, .6, -.55]], { out: [0, 0, 1], th: .012 }); panel(k, [[.405, .6, -.55], [.55, .62, -.53], [.53, .56, -.64], [.405, .55, -.66]], { out: [0, 1, .3], th: .012 })
  for (const [z, a, x] of [[-.43, -.16, 0], [-.47, -.32, -.05]]) k.at(-.44 + x, .84, z, () => { k.lathe([[.014, 0], [.012, .17], [0, .17]], { m: 'main', n: 6 }); k.at(0, .15, 0, () => k.lathe([[.012, 0], [.019, .015], [.018, .08], [0, .09]], { m: 'rubber', n: 8 })) }, [a, 0, 0]); k.at(-.45, .83, -.45, () => box(k, .14, .05, .15, { b: .01 }))
}
/** The shield: one flat plate that leans back, a hinged strip along its top with a dip in the middle, a step in on each side, a wedge cut out below; the slot of the gun with a shoulder on each side, the window of the sight and the closed hood before the dial sight at its left. Returns { on(x, y): the place on it, n, z(y), id }. */
export function shield25(k) {
  const z = y => .09 + (1.745 - y) * .4145, n = [0, .383, .924], p = (x, y, d = 0) => [x, y + d * n[1], z(y) + d * n[2]], on = (x, y) => p(x, y, .001), hinge = 1.57, both = L => [...L, ...L.map(([x, y]) => [-x, y]).reverse()]
  const id = cutPlate(k, both([[.942, hinge], [.936, 1.035], [.925, 1.02], [.875, 1.02], [.862, 1.0], [.855, .625], [.84, .61], [.205, .61], [.19, .62], [.08, .822]]), [
    both([[.165, .968], [.175, 1.05], [.24, 1.085], [.245, 1.2], [.22, 1.245], [.15, 1.262], [.145, 1.42], [.095, 1.445], [.07, 1.475], [.03, 1.486]]), [[.566, 1.41], [.566, 1.52], [.545, 1.543], [.455, 1.54], [.434, 1.52], [.434, 1.38], [.465, 1.33], [.515, 1.327]]], p, n, .014)
  const flap = both([[.942, hinge + .006], [.945, 1.725], [.925, 1.745], [.15, 1.745], [.135, 1.73], [.085, 1.728], [.06, 1.702], [.025, 1.69]]); cutPlate(k, flap, [], p, n, .014)
  for (const [x, w] of [[-.9, .08], [-.42, .1], [0, .09], [.42, .1], [.9, .08]]) { put(k, on(x, hinge + .002), n, () => { k.at(-w / 2, .006, 0, () => k.rod(.011, w, { axis: 'x', m: 'main', n: 6 })) }); if (x) rivets(k, on(x - .025, hinge - .045), on(x + .025, hinge - .045), 2, n, .012) }
  rivets(k, on(-.27, 1.487), on(-.13, 1.487), 3, n, .012); rivets(k, on(.13, 1.487), on(.4, 1.487), 4, n, .012); rivets(k, on(-.34, .88), on(-.13, .88), 4, n, .012); rivets(k, on(.34, .88), on(.13, .88), 4, n, .012)
  for (const s of [1, -1]) {
    for (const [a, b, c] of [...(s > 0 ? [[[.8, 1.46], [.8, 1.34], 3]] : []), [[.8, 1.17], [.8, .89], 4], [[.345, .81], [.345, .66], 4], [[.31, 1.22], [.31, 1.12], 2], [[.75, 1.7], [.72, 1.7], 2], [[.22, 1.7], [.19, 1.7], 2], [[.6, 1.0], [.6, .68], 4]]) rivets(k, on(s * a[0], a[1]), on(s * b[0], b[1]), c, n, .0125)
    // the three-cornered eyes above the hinge, the staples and the bar for the ropes
    put(k, on(s * .44, 1.605), n, () => { k.at(0, .006, 0, () => box(k, .11, .01, .07, { b: 0 })); flankUp(k, s * .03) }); for (const [x, y] of [[.685, 1.48], [.74, 1.48], [.685, .878], [.737, .878], [.41, .995], [.57, .995]]) if (s < 0 || y < 1) put(k, on(s * x, y), n, () => pipe(k, [[0, 0, -.028], [0, .022, -.024], [0, .022, .024], [0, 0, .028]], .007, 'main', 5))
    { const a = p(s * .62, 1.245, .03), b = p(s * .8, 1.285, .03); beam(k, a, b, .03, .012, { up: n, b: 0 }); for (const [x, y] of [[.625, 1.247], [.795, 1.284]]) put(k, on(s * x, y), n, () => k.lathe([[.012, 0], [.012, .032], [0, .032]], { n: 6, m: 'main' })) }
  }
  // the closed hood before the dial sight: a box that stands out from the plate and slopes down to its front
  flank(k, .365, [[.225, 1.47], [.38, 1.434], [.405, 1.365], [.3, 1.28]], .09, { b: .006 }); for (const y of [1.33, 1.38, 1.43]) rivets(k, on(.425, y), on(.425, y), 1, n, .01)
  return { on, n, z, id }
}
/** The eye on the flap of the shield: an upright three-cornered ear that stands out from the plate, with a hole. */
const flankUp = (k, x) => { flank(k, x, [[.035, .004], [.035, .1], [.012, .1], [-.05, .004]], .01, { b: 0 }); k.at(x, .04, .008, () => k.lathe([[.014, -.0065], [.014, .0065]], { axis: 'x', m: 'ink', n: 8 })) }
/** What hangs on the shield: the tow rope with its chain, the numbered aiming post, the red and blue sign of the battery with its letter. */
export function kit25(k, { on, n, id }) {
  const m = 'trim', rope = [[-.56, 1.47], [-.6, 1.45], [-.63, 1.29], [-.62, .99], [-.6, .71], [-.54, .61]], mirrored = rope.map(([x, y]) => [-1.08 - x, y]), at = (x, y, d) => on(x, y).map((v, i) => v + n[i] * d)
  for (const [q, d] of [[0, .035], [.045, .05], [.085, .036]]) for (const [P, s] of [[rope, 1], [mirrored, -1]]) pipe(k, P.map(([x, y], i) => at(x + s * q * (i && i < 5 ? 1 : .5), y - q * .6 * (i < 2 ? 1 : 0), d)), .021, m, 6); put(k, at(-.54, 1.09, .06), n, () => box(k, .2, .05, .045, { m, b: .01 })); k.one(() => { for (let i = 0; i < 9; i++) k.at(...at(-.54, 1.39 - i * .034, .075), () => k.lathe([[.01, -.007], [.021, -.007], [.021, .007], [.01, .007], [.01, -.007]], { axis: i % 2 ? 'x' : 'z', m: 'ink', n: 8 })) })
  // the aiming post lies across, above the wedge: black with white figures
  const A = at(-.33, .9, .075), B = at(.68, .9, .075); beam(k, A, B, .024, .024, { m: 'ink', b: 0 }); put(k, at(.2, .9, .08), n, () => { box(k, .56, .04, .085, { m: 'ink', b: .004 }); const id = k.piece; for (let i = 0; i < 6; i++) k.at(.225 - i * .09, .024, 0, () => stencil(k, String(i + 1), .066, { on: id })) }); for (const x of [-.25, .6]) put(k, on(x, .89), n, () => box(k, .03, .12, .09, { b: .006 }))
  put(k, on(-.846, 1.42), n, () => painted(k, id, () => { for (const [x, z, w, l, c] of [[0, 0, .17, .17, 'frame'], [-.0425, .0425, .085, .085, 'panel']]) k.at(x, .002 + (c === 'panel' ? .003 : 0), z, () => k.plate([[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], .002, { m: c, b: 0 })) })); put(k, at(-.846, 1.42, .006), n, () => stencil(k, 'A', .105, { on: id }))
}
/** Behind the shield, at the left: the arm on the trunnion with its link, the plate of the range scale with its silver cone and reader, the bracket above it with the dial sight, the two hand wheels, the rack; stays that hold the shield, the cases on its back. All in the heights of the gun standing on its wheels; dy, dz move it with other trunnions. */
export function layer25(k, { T = .14, Y = 1.17 } = {}) {
  const dy = Y - 1.17, dz = T - .14, lathe = (x, y, z, P, axis, o) => k.at(x, y, z, () => k.lathe(P, { axis, m: 'main', n: 12, ...o }))
  k.at(0, dy, dz, () => {
    // the arm up from the trunnion and the link to the bracket
    lathe(.43, 1.17, .14, [[.036, 0], [.056, 0], [.056, .035], [.05, .04], [.036, .04], [.036, 0]], 'x', { n: 16, hi: [1] }); beam(k, [.448, 1.215, .15], [.448, 1.395, .186], .022, .05, { up: [0, 0, 1], b: 0 }); lathe(.43, 1.405, .188, [[0, 0], [.026, 0], [.026, .04], [0, .04]], 'x'); pipe(k, [[.46, 1.405, .188], [.46, 1.42, .06], [.455, 1.425, -.03]], .014, 'main', 8); pipe(k, [[.46, 1.411, .13], [.46, 1.419, .06]], .021, 'main', 8)
    // the plate with its round cover, the beam that carries it from the cradle
    flank(k, .46, [[.055, 1.325], [-.035, 1.395], [-.15, 1.375], [-.25, 1.36], [-.3, 1.26], [-.245, 1.2], [-.3, 1.08], [-.205, 1.085], [-.135, 1.06], [-.075, 1.14], [-.01, 1.205]], .035, { b: .006 }); lathe(.476, 1.21, -.06, [[0, 0], [.028, 0], [.028, .007], [.018, .01], [0, .01]].map(([r, x]) => [r, x]), 'x', { n: 14 }); k.at(.32, 1.25, -.1, () => box(k, .26, .09, .13, { b: .012 })); k.at(.24, 1.14, -.22, () => box(k, .04, .3, .07, { m: 'metal', b: .006 }), [.2, 0, 0])
    // the silver cone and the reader under it
    lathe(.478, 1.335, -.235, [[.086, 0], [.089, .012], [.03, .175], [.022, .185], [0, .185]], 'x', { m: 'metal', n: 20, hi: [0] }); k.at(.57, 1.235, -.25, () => box(k, .2, .02, .035, { m: 'metal', b: .004 })); k.at(.48, 1.245, -.245, () => box(k, .03, .04, .05, { b: .004 }))
    // the bracket with its two openings, the telescope and the dial sight
    for (const [a, b] of [[[1.385, -.03], [1.5, -.075]], [[1.5, -.075], [1.5, -.24]], [[1.49, -.08], [1.38, -.2]], [[1.5, -.24], [1.375, -.245]]]) beam(k, [.45, a[0], a[1]], [.45, b[0], b[1]], .03, .03, { b: 0 }); for (const z of [-.075, -.23]) lathe(.43, 1.505, z, [[0, 0], [.02, 0], [.02, .045], [0, .045]], 'x')
    lathe(.42, 1.46, -.35, [[0, 0], [.024, 0], [.024, .11], [.03, .12], [.03, .16], [0, .16]], 'z', { n: 12, hi: [4] }); lathe(.42, 1.46, -.189, [[.022, 0], [0, .002]], 'z', { m: 'glass', n: 10 }); k.at(.42, 1.42, -.365, () => box(k, .05, .18, .055, { b: .01 })); lathe(.42, 1.51, -.365, [[.02, 0], [.02, .03], [.027, .035], [.027, .05], [0, .05]], 'y'); lathe(.42, 1.375, -.395, [[.014, -.03], [.02, -.03], [.014, 0]].reverse().map(([r, z]) => [r, z]).reverse(), 'z', { m: 'rubber', n: 10 }); pipe(k, [[.42, 1.36, -.38], [.42, 1.35, -.42], [.42, 1.375, -.43]], .01)
    // the knob below the plate
    pipe(k, [[.44, 1.065, -.05], [.5, 1.065, -.05]], .012); lathe(.495, 1.065, -.05, [[0, 0], [.036, 0], [.036, .025], [.03, .03], [0, .03]], 'x', { m: 'metal', n: 14, hi: [2] })
    // the two hand wheels: for the line on the outside, for the height to the rear, each on its case
    put(k, [.535, .85, -.325], [1, 0, 0], () => handWheel(k, .095, 'metal', 4)); k.at(.43, .87, -.325, () => box(k, .1, .09, .09, { b: .014 })); put(k, [.435, .95, -.49], [0, .05, -1], () => handWheel(k, .095, 'main', 4)); pipe(k, [[.435, .955, -.3], [.435, .951, -.42]], .02, 'main', 8); lathe(.435, .96, -.33, [[0, 0], [.036, 0], [.042, .012], [.042, .115], [.036, .127], [0, .127]], 'z', { hi: [2] }); k.at(.4, .98, -.26, () => box(k, .05, .12, .1, { b: .01 }))
  })
  // the stays of the shield and what is strapped to its back: a case and the card of the ranges at the left, a satchel at the right
  const back = (x, y, d = .02) => [x, y - d * .383, .09 + (1.745 - y) * .4145 - d * .924], n = [0, -.383, -.924]
  for (const s of [1, -1]) { beam(k, [s * .38, Y + .03, T + .12], back(s * .72, 1.3), .03, .014, { b: 0 }); beam(k, [s * .38, .72, .3], back(s * .8, .78), .035, .014, { b: 0 }); beam(k, back(s * .3, 1.5, .034), back(s * .3, .95, .034), .035, .02, { up: n, b: 0 }) }
  put(k, back(.84, 1.24, .055), n, () => { box(k, .09, .08, .2, { m: 'rubber', b: .02 }); for (const z of [-.06, .06]) k.at(0, .003, z, () => box(k, .1, .084, .014, { m: 'trim', b: 0 })) }); put(k, back(.83, 1.06, .03), n, () => box(k, .12, .03, .1, { b: .006 })); put(k, back(-.8, 1.44, .06), n, () => box(k, .19, .09, .2, { m: 'rubber', b: .02 }))
  // the curved rail over the window
  pipe(k, [[.72, 1.45], [.64, 1.52], [.52, 1.555], [.4, 1.55], [.36, 1.5]].map(([x, y]) => back(x, y, .025)), .01)
}
/** All that turns on the platform, from its parts. brake: with the muzzle brake of 1943. up: how far the gun looks up. */
export function build25(rig, { brake = true, up = .26, h = .11 } = {}) {
  const T = .14, Y = 1.17, tur = rig.node(null, [0, 0, 0]), lift = rig.node(tur, [0, h * M, 0])
  roll(rig, [[.91, 0, .46, .235]], wheel17, { steer: 99, node: lift }); rig.add('body', null, k => real(k, () => platform25(k, { h })))
  rig.add('body', lift, k => real(k, () => { trail25(k, { foot: -h + .012 }); saddle25(k, { T, Y }) })); rig.add('turret', lift, k => real(k, () => { kit25(k, shield25(k)); layer25(k, { T, Y }) })); let end = 0
  const g = rig.add('main', lift, k => real(k, () => k.at(0, Y, T, () => k.at(0, .13, 0, () => { cradle25(k); k.moving('recoil', [0, 0, 0], () => { end = gun25(k, { end: brake ? boxBrake : undefined }) }) }), [-up, 0, 0]))), c = Math.cos(up), s = Math.sin(up)
  rig.main = { ...g, mouth: [[0, (Y + .13 * c + end * s) * M, (T - .13 * s + end * c) * M]] }; return { tur }
}

// 25-pounder: a short thick gun with a block of a muzzle brake over a deep riveted cradle, one wide flat shield with a hinged strip above and a wedge cut out below, a riveted box trail that bends down to one great spade, and the round spoked platform under its wheels: the whole gun turns on it.
models['uk-gun-25pdr'] = { family: 'uk-gun-25pdr', real: true, paint: BROWN, paints: { ca: { main: '#6a6e48' } }, build: rig => build25(rig) }
