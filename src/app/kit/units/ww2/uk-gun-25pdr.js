// The British 25-pounder on its round firing platform, ready to fire, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { ShapeUtils, Vector2 } from 'three'
import { lerp } from '../../forms.js'
import { bar, begin, bore, face, flank, round, strap } from './uk-gun-17pdr.js'
import { M, beam, box, brick, gunTube, handWheel, painted, panel, pipe, put, real, rivets, roll, stencil, tire } from './rolling.js'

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
/** The muzzle brake of the 25-pounder: a block with flat sides, cut corners and two large round holes right through it, behind a round collar. It starts at z on a tube of radius r. Returns where it ends. */
export function boxBrake(k, z, r = .074) {
  const l = .34, w = .094, h = .118, c = .035, a = z + .1, b = z + .1 + l, mid = a + l * .5
  k.lathe([[r, z - .02], [r * 1.18, z], [r * 1.18, z + .07], [r * 1.3, a + .02], [r * .9, a + .03]], { axis: 'z', m: 'main', n: 20, hi: [1] })
  const up = [[-w, h - c], [-w + c, h], [w - c, h], [w, h - c]], oct = [...up, ...up.map(([x, y]) => [-x, -y])]
  for (const s of [1, -1]) holed(k, s * w, s, [[a, h - c], [b, h - c], [b, c - h], [a, c - h]], [[a + l * .28, 0, .066], [a + l * .73, 0, .066]], .02)
  for (const s of [1, -1]) k.one(() => { begin(k); const p = up.map(([x, y]) => [x, y * s]); for (let i = 0; i < 3; i++) { const [q, t] = [p[i], p[i + 1]]; face(k, [q[0], q[1], a], [t[0], t[1], a], [t[0], t[1], b], [q[0], q[1], b], [q[0] + t[0], (q[1] + t[1]) * (i === 1 ? 2 : 1), 0]) } })
  k.at(0, 0, mid, () => k.lathe([[.045, -.015], [.09, -.015], [.09, .015], [.045, .015], [.045, -.015]], { axis: 'z', m: 'main', n: 16 })); bar(k, oct.map(([x, y]) => [x * .97, y * .97]), a, a + .025, { b: 0 })
  panel(k, [...oct.map(([x, y]) => [x, y, b])], { out: [0, 0, 1], th: .03 }); k.lathe([[.064, b + .001], [.05, b + .004]], { axis: 'z', m: 'main', n: 18, hi: [0] }); k.lathe([[.052, b + .0045], [0, b + .0045]], { axis: 'z', m: 'ink', n: 18 }); return b
}
/** The gun: a thick jacket up to a collar, a plain tube before it, the tall steel breech ring with its cut from above. The bore is y = 0, z = 0 the trunnions. end(k, z, r): what sits on the muzzle. Returns where the muzzle is. */
export function gun25(k, { end } = {}) {
  gunTube(k, [[-.62, .112], [.68, .11], [.68, .092], [1.2, .082], [1.74, .076], ...(end ? [] : [[1.741, .076]])], { bore: .045, n: 22 }); let z = 1.74; if (end) z = end(k, 1.74, .076); else bore(k, 1.742, .076, .045)
  k.lathe([[.1, .6], [.132, .605], [.132, .67], [.112, .68], [.112, .72], [.09, .725]], { axis: 'z', m: 'main', n: 22, hi: [1, 3] }); for (const s of [1, -1]) k.at(s * .115, -.05, .64, () => box(k, .06, .12, .09, { b: .012 }))
  bar(k, [[-.125, -.26], [.125, -.26], [.125, .1], [.095, .125], [-.095, .125], [-.125, .1]], -.66, -.42, { b: .01 })
  const m = 'metal', o = [[-.15, -.3], [.15, -.3], [.15, .115], [.12, .14], [-.12, .14], [-.15, .115]]
  bar(k, o, -.74, -.62, { m, b: .01 }); bar(k, [[-.15, -.3], [.15, -.3], [.15, .115], [.12, .14], [.075, .14], [.075, .0], ...round([0, .0], .075, PI / 2, PI * 1.5, 8), [-.075, .14], [-.12, .14], [-.15, .115]], -.88, -.74, { m, b: .01 })
  k.at(0, 0, -.742, () => { k.lathe([[.05, -.006], [.066, -.006], [.066, 0]].reverse(), { axis: 'z', m: 'metal', n: 16 }); k.lathe([[0, -.009], [.052, -.009]], { axis: 'z', m: 'ink', n: 14 }) })
  k.at(0, -.17, -.884, () => { box(k, .13, .16, .012, { m: 'main', b: .003 }); k.at(.02, .02, -.014, () => k.lathe([[0, -.012], [.03, -.012], [.03, 0]], { axis: 'z', m: 'main', n: 12 })) }); k.at(.16, .01, -.86, () => k.rod(.011, .46, { axis: 'z', m: 'main', n: 6 })); for (const q of [-.8, -.62]) k.at(.158, .01, q, () => box(k, .03, .04, .04, { b: .005 }))
  pipe(k, [[-.15, -.02, -.8], [-.2, -.0, -.83], [-.21, .02, -.97]], .015); k.at(-.21, .02, -.97, () => k.lathe([[0, -.09], [.024, -.08], [.024, -.01], [0, 0]], { axis: 'z', m: 'trim', n: 8 })); return z
}
/** The cradle: a deep riveted trough under the barrel, in front the cast head with the ends of the recoil gear. It stays when the gun runs back. */
export function cradle25(k) {
  bar(k, [[-.135, -.13], [.135, -.13], [.135, -.33], [.115, -.35], [-.115, -.35], [-.135, -.33]], -.42, 1.16, { b: .008 }); for (const s of [1, -1]) k.at(s * .13, -.128, .37, () => box(k, .04, .02, 1.56, { b: .004 }))
  for (const s of [1, -1]) { rivets(k, [s * .135, -.155, .22], [s * .135, -.155, 1.1], 11, [s, 0, 0], .0135); rivets(k, [s * .135, -.31, .22], [s * .135, -.31, 1.1], 11, [s, 0, 0], .0135) } rivets(k, [.05, -.35, .3], [.05, -.35, 1.1], 8, [0, -1, 0], .012); rivets(k, [-.05, -.35, .3], [-.05, -.35, 1.1], 8, [0, -1, 0], .012)
  k.at(0, -.24, 1.15, () => { bar(k, [[-.15, .09], [-.12, .12], [.12, .12], [.15, .09], [.15, -.09], [.12, -.12], [-.12, -.12], [-.15, -.09]], 0, .04, { b: .006 }); k.at(0, 0, .035, () => bar(k, [[-.125, .06], [-.09, .1], [.09, .1], [.125, .06], [.125, -.06], [.09, -.1], [-.09, -.1], [-.125, -.06]], 0, .2, { b: .02, to: .8 })) })
  for (const [x, y, r, l] of [[.0, -.2, .034, .13], [.06, -.275, .024, .06], [-.06, -.275, .024, .06]]) k.at(x, y, 1.37, () => k.lathe([[0, 0], [r, 0], [r, l * .8], [r * .7, l], [0, l]], { axis: 'z', m: 'main', n: 12, hi: [2] })); for (const s of [1, -1]) for (const y of [-.15, -.33]) k.at(s * .145, y, 1.19, () => k.lathe([[.018, -.035], [.026, -.035], [.026, .025], [.016, .035], [0, .035]], { axis: 'z', m: 'main', n: 8 }))
  pipe(k, [[-.14, -.1, .1], [-.155, -.09, .6], [-.15, -.1, 1.17]], .014); k.at(-.155, -.09, .9, () => box(k, .03, .035, .06, { b: .005 }))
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
/** Its wheel: a dished disc with eight nuts, a heavy hub with a large nut and a ring, four clamps on the rim. */
export function wheel25(k, r, w) {
  const h = w / 2, q = r * .62, lx = (p, o) => k.lathe(p, { axis: 'x', n: 24, m: 'main', ...o }), dots = (n, R, x, a, b, m = 'main') => k.one(() => ring(n, t => k.at(x, Math.cos(t) * R, Math.sin(t) * R, () => k.at(0, 0, 0, () => brick(k, a, b, b * 1.3, { m }), [t, 0, 0]))))
  tire(k, r, w, { tread: 'bar', rim: .6, n: 17 }); lx([[0, -h * .5], [q * .5, -h * .5], [q, -h * .74]], { m: 'rubber' })
  lx([[q, h * .5], [q * 1.03, h * .78], [q * .97, h * .84], [q * .9, h * .7], [q * .84, h * .2], [q * .8, h * .1], [q * .5, h * .16], [q * .44, h * .34], [q * .32, h * .4], [q * .3, h * .82], [q * .24, h * .9], [q * .2, h * .9], [q * .19, h * 1.16], [q * .12, h * 1.22], [0, h * 1.22]], { hi: [1, 9] })
  k.one(() => ring(8, a => k.at(h * .12, Math.cos(a) * q * .66, Math.sin(a) * q * .66, () => k.lathe([[r * .045, 0], [r * .045, r * .05], [r * .02, r * .075], [0, r * .075]], { axis: 'x', n: 6, m: 'metal' })), PI / 8)); dots(4, q * .92, h * .66, .05, .035)
}
/** The box trail with its hump: two riveted girders beside the breech, two cross tubes, the roll behind the hump, the arms that carry the platform on the march, the great spade and the towing eye. The wheels stand on y = 0; the spade reaches down to y = foot. */
export function trail25(k, { foot = 0 } = {}) {
  const top = [[.42, .82], [.0, .9], [-1.05, .88], [-1.3, .95], [-1.5, .93], [-2.3, .38 + foot]], low = [[-2.3, .2 + foot], [-1.52, .7], [-1.28, .73], [-1.05, .68], [.0, .66], [.42, .6]], half = z => (z > -1.4 ? .37 : lerp(.37, .2, (-1.4 - z) / .9))
  // each girder follows its outline and closes in towards the spade
  for (const s of [1, -1]) {
    const pair = top.map((t, i) => [t, low[low.length - 1 - i]]); k.one(() => { begin(k); for (const [d, e] of [[.035, 1], [-.035, -1]]) for (let i = 0; i + 1 < pair.length; i++) { const p = ([z, y]) => [s * (half(z) + d), y, z]; face(k, p(pair[i][0]), p(pair[i + 1][0]), p(pair[i + 1][1]), p(pair[i][1]), [s * e, 0, 0]) } })
    // flanges above and below, and rivets along both
    for (const L of [top, low]) for (let i = 0; i + 1 < L.length; i++) { const p = ([z, y]) => [s * half(z), y, z]; beam(k, p(L[i]), p(L[i + 1]), .1, .02, { b: .004 }) }
    for (const [a, b, n] of [[[.0, .865], [-1.0, .848], 11], [[.0, .695], [-1.0, .715], 11], [[-1.56, .84], [-2.2, .395 + foot], 7]]) rivets(k, [s * (half(a[0]) + .036), a[1], a[0]], [s * (half(b[0]) + .036), b[1], b[0]], n, [s, 0, 0], .0125)
    // the arms for the platform, each with a hole, and the stay in front of them
    const w = panel(k, [[.33, .66, -1.62], [.44, .73, -1.55], [.63, .69, -1.62], [.66, .62, -1.72], [.5, .52, -1.92], [.28, .55, -1.86]].map(([x, y, z]) => [s * x, y + foot * .5, z]), { out: [0, 1, -.3], th: .03, hi: [1, 2, 3] }); put(k, [s * .5, .64 + foot * .5, -1.7], w.n, () => { k.lathe([[.066, .004], [.08, .004], [.08, .01], [.066, .012]], { n: 16, m: 'main' }); k.lathe([[.067, .005], [0, .006]], { n: 16, m: 'ink' }) }); pipe(k, [[s * .41, .78, -1.0], [s * .56, .64, -1.35], [s * .63, .62 + foot * .5, -1.66]], .016)
    k.at(s * .37, .92, -.98, () => k.lathe([[.045, -.02], [.065, -.02], [.065, .012], [.045, .012], [.045, -.02]], { n: 14, m: 'main', hi: [2] }))
  }
  k.at(-.37, .8, -1.16, () => k.rod(.05, .74, { axis: 'x', m: 'main', n: 14 }))
  k.at(-.43, .93, -1.5, () => k.lathe([[0, 0], [.055, .01], [.09, .05], [.1, .1], [.1, .76], [.09, .81], [.055, .85], [0, .86]], { axis: 'x', m: 'main', n: 16, soft: true }))
  // the spade: a deck between the girders, a deep curved blade, cheeks, and handles to lift it by
  const g = foot, dk = .4 + g
  panel(k, [[-.24, dk, -2.12], [.24, dk, -2.12], [.26, dk - .04, -2.5], [-.26, dk - .04, -2.5]], { out: [0, 1, 0], th: .03, hi: [2] }); const bl = [[-2.5, dk - .05], [-2.62, dk - .16], [-2.6, dk - .28], [-2.48, g + .015]]
  for (let i = 0; i < 3; i++) { const [a, b] = [bl[i], bl[i + 1]], w = [.3, .4, .43, .4]; panel(k, [[-w[i], a[1], a[0]], [w[i], a[1], a[0]], [w[i + 1], b[1], b[0]], [-w[i + 1], b[1], b[0]]], { out: [0, i ? -.2 : .6, -1], th: .02, hi: i === 2 ? [2] : [] }) }
  for (const s of [1, -1]) { flank(k, s * .24, [[-2.05, dk + .02], [-2.5, dk - .04], [-2.6, dk - .18], [-2.48, g + .02], [-2.24, g + .1]], .022, { b: .004 }); panel(k, [[s * .25, dk - .1, -2.3], [s * .4, dk - .17, -2.55], [s * .41, dk - .28, -2.5], [s * .25, dk - .22, -2.2]], { out: [s, .5, .6], th: .014 }); pipe(k, [[s * .27, dk - .02, -2.3], [s * .42, dk + .03, -2.4], [s * .43, dk - .03, -2.62], [s * .3, dk - .07, -2.6]], .017) }
  k.at(0, dk + .05, -2.38, () => { k.lathe([[0, -.13], [.045, -.13], [.045, .13], [0, .13]], { axis: 'x', m: 'main', n: 12, hi: [2] }); for (const s of [1, -1]) k.at(s * .09, .0, .02, () => k.lathe([[.0, -.06], [.034, -.06], [.034, .07], [.024, .08], [0, .08]], { m: 'main', n: 10 })) }); beam(k, [0, dk + .02, -2.3], [0, dk + .0, -2.66], .07, .07); k.at(0, dk - .0, -2.75, () => k.lathe([[.052, -.026], [.092, -.026], [.092, .026], [.052, .026], [.052, -.026]], { m: 'metal', n: 18 }))
}
/** The carriage in front of it: the axle, the riveted side plates that carry the trunnions, the round seat of the layer, the brake levers. bore: the height of the trunnions. */
export function saddle25(k, { T = .1, Y = 1.04 } = {}) {
  k.at(-.78, .46, 0, () => k.rod(.062, 1.56, { axis: 'x', m: 'main', n: 14 })); k.at(-.3, .46, 0, () => k.lathe([[0, 0], [.1, 0], [.12, .03], [.12, .57], [.1, .6], [0, .6]], { axis: 'x', m: 'main', n: 16, hi: [1, 3] })); for (const s of [1, -1]) k.at(s * .7, .46, 0, () => k.lathe([[0, -.05], [.11, -.05], [.12, -.03], [.12, .05], [0, .05]], { axis: 'x', m: 'main', n: 16, hi: [2] }))
  for (const s of [1, -1]) {
    flank(k, s * .3, [[.44, .44], [.4, .72], [.2, 1.04], [T + .09, Y + .05], [T - .07, Y + .06], [-.02, 1.0], [-.34, .9], [-.42, .86], [-.42, .68], [-.2, .62], [.1, .38], [.34, .38]], .06, { b: .01 }); k.at(s * .32, Y, T, () => k.lathe([[0, 0], [.08, 0], [.08, .055], [.055, .07], [.05, .05], [0, .05]].map(([r, x]) => [r, s * x]), { axis: 'x', m: 'main', n: 16 }))
    rivets(k, [s * .332, .5, .4], [s * .332, .7, .37], 4, [s, 0, 0], .012); rivets(k, [s * .332, .76, .33], [s * .332, .98, .2], 4, [s, 0, 0], .012); rivets(k, [s * .332, .93, -.08], [s * .332, .87, -.34], 5, [s, 0, 0], .012); beam(k, [s * .3, .42, .3], [s * .3, .6, .48], .06, .04); for (const y of [.55, .72]) k.at(s * .38, y, -.1, () => box(k, .12, .03, .2, { b: .006 }))
  }
  k.at(0, .62, .36, () => box(k, .56, .05, .1, { b: .01 })); beam(k, [0, .36, 0], [0, .2, 0], .07, .07); for (const s of [1, -1]) beam(k, [s * .3, .44, -.1], [s * .06, .17, -.02], .045, .03)
  // the seat at the left, the levers of the wheel brakes at the right
  k.at(.6, .72, -.56, () => { k.lathe([[.15, 0], [.165, .012], [.165, .03], [.14, .04], [0, .036]], { m: 'trim', n: 22, hi: [2] }); k.lathe([[.022, -.2], [.022, 0]], { m: 'main', n: 10 }) }); beam(k, [.4, .55, -.45], [.62, .55, -.57], .05, .04); beam(k, [.4, .7, -.4], [.6, .56, -.56], .025, .025)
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
  k.at(.38, Y + .27, T - .2, () => { box(k, .05, .16, .22, { b: .01 }); k.at(.01, .12, -.02, () => { k.lathe([[.034, 0], [.034, .07], [.045, .08], [.045, .13], [.03, .14], [0, .14]], { m: 'main', n: 12, hi: [2] }); k.at(0, .045, -.03, () => k.lathe([[0, -.09], [.024, -.09], [.02, 0]], { axis: 'z', m: 'rubber', n: 10 })); k.at(0, .105, .045, () => k.lathe([[.018, 0], [0, .002]], { axis: 'z', m: 'glass', n: 10 })) }) }); for (const s of [1, -1]) beam(k, [.38, Y + .22, T - .06], [.36 + s * .0, Y + .26, .2], .03, .03)
  put(k, [.45, .88, -.36], [.25, .15, -1], () => handWheel(k, .1, 'main')); put(k, [.47, .76, -.24], [1, .1, -.3], () => handWheel(k, .1, 'metal')); pipe(k, [[.44, .88, -.28], [.4, .9, -.12]], .02); k.at(.38, .9, -.14, () => box(k, .1, .1, .16, { b: .012 })); k.at(.2, .92, -.3, () => box(k, .04, .3, .07, { m: 'metal', b: .006 }), [.2, 0, 0])
  for (const s of [1, -1]) { strap(k, [s * .33, .72, .3], [s * .8, .66, .4], .05, .016); strap(k, [s * .33, .98, .16], [s * .7, 1.28, .16], .05, .016); k.at(s * .78, 1.22, .13, () => box(k, .15, .2, .07, { m: 'rubber', b: .014 })) }
}
/** All that turns on the platform, from its parts. brake: with the muzzle brake of 1943. up: how far the gun looks up. */
export function build25(rig, { brake = true, up = .26, h = .11 } = {}) {
  const T = .1, Y = 1.17, y = Y - .13, tur = rig.node(null, [0, 0, 0]), lift = rig.node(tur, [0, h * M, 0])
  roll(rig, [[.89, 0, .46, .235]], (k, r, w) => wheel25(k, r, w), { steer: 99, node: lift }); rig.add('body', null, k => real(k, () => platform25(k, { h })))
  rig.add('body', lift, k => real(k, () => { trail25(k, { foot: -h + .012 }); saddle25(k, { T, Y: y }) })); rig.add('turret', lift, k => real(k, () => { kit25(k, shield25(k)); layer25(k, { T, Y: y }) })); let end = 0
  const g = rig.add('main', lift, k => real(k, () => k.at(0, y, T, () => k.at(0, .13, 0, () => { cradle25(k); k.moving('recoil', [0, 0, 0], () => { end = gun25(k, { end: brake ? boxBrake : undefined }) }) }), [-up, 0, 0]))), c = Math.cos(up), s = Math.sin(up)
  rig.main = { ...g, mouth: [[0, (y + .13 * c + end * s) * M, (T - .13 * s + end * c) * M]] }; return { tur }
}

// 25-pounder: a short thick gun with a block of a muzzle brake over a deep riveted cradle, one wide flat shield with a hinged strip above and a wedge cut out below, a humped box trail with one great spade, and the round spoked platform under its wheels: the whole gun turns on it.
models['uk-gun-25pdr'] = { family: 'uk-gun-25pdr', real: true, paint: BROWN, paints: { ca: { main: '#6a6e48' } }, build: rig => build25(rig) }
