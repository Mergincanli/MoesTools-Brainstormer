// Italian towed guns, ready to fire, the crew away. All in metres inside real(); +X is the left of the gun (where the layer sits), +Z its muzzle, y = 0 the ground.
// Drawn from photographs of museum guns and of the war, measured by several cameras at once; the main sizes are those written on the makers' drawings.
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { bar, bore, face, flank, round } from './uk-gun-17pdr.js'
import { M, beam, bent, box, brick, gunTube, handWheel, panel, pipe, put, real, roll } from './rolling.js'
import { cut, gutter, studs } from './su-guns.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 28, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 20, ...o })
/** Runs fn(a, i) n times around the X axis. */
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** Italian grey-green, a little lighter than on the gun, for it is small in its picture; the sand of the desert and of the last year in Italy. */
export const VERDE = { main: '#7a8166', frame: '#4b4f40', trim: '#8f7a52', panel: '#5c634c', metal: '#8d8a7c', rubber: '#353432', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
const SABBIA = { main: '#c8ab72', frame: '#5d513c', trim: '#8a6a40', panel: '#a98e5b' }

/** A smooth skin through a net of points G[row][column]: castings. out: about the way its first corner looks. */
export function skin(k, G, out, { m = 'main', hi } = {}) {
  const R = G.length, C = G[0].length, N = G.map((row, i) => row.map((_, j) => unit(cross(sub(G[Math.min(i + 1, R - 1)][j], G[Math.max(i - 1, 0)][j]), sub(G[i][Math.min(j + 1, C - 1)], G[i][Math.max(j - 1, 0)])))))
  const s = dot(N[R >> 1][C >> 1], out) < 0 ? -1 : 1; for (const r of N) for (const n of r) for (let q = 0; q < 3; q++) n[q] *= s
  k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) { const n = [N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]]; face(k, G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j], unit(n.reduce((a, b) => add(a, b))), n) } })
}
/** A nut on its stud that looks along +X. */
const nut = (k, x, a, R, r, m = 'metal') => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [r * .92, r * .8], [r * .42, r * .9], [r * .38, r * 1.5], [0, r * 1.55]], { n: 6, m }))

// ================================================================ the 105 mm gun 105/28
/**
 * The cast wheel of the Italian guns that lorries tow, on a hard tyre: n fat round spokes that grow into the rim and the hub, windows with round corners between them, a hub disc with as many nuts and ribs, small rivets round the rim.
 */
export function castWheel(k, r, w, { n = 10, rim = .81, tread = 'wave', fine = true, gap = 1 } = {}) {
  const h = w / 2, q = r * rim, half = PI / n, N = fine ? 40 : 26
  // the tyre: flat, with a side that leans in, and wavy grooves from both shoulders
  lx(k, [[q, -h * .84], [q * 1.05, -h * .96], [r * .95, -h], [r, -h * .84], [r, h * .84], [r * .95, h], [q * 1.05, h * .96], [q, h * .84]], { m: 'rubber', n: N, hi: [3] })
  k.one(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { m: 'ink', top: false, low: false }); const at = (a, x, R) => [x * h, Math.cos(a) * R, Math.sin(a) * R], e = .019
    if (tread === 'arrow') { // arrows round the tread and a row of short slots on the side
      ring(30, a => { for (const s of [1, -1]) face(k, at(a - .03, s * .05, r * 1.003), at(a + .02, s * .05, r * 1.003), at(a + .11, s * .86, r * 1.002), at(a + .06, s * .86, r * 1.002), [0, Math.cos(a), Math.sin(a)]) })
      ring(28, a => { const q = (b, R) => [h * 1.004, Math.cos(a + b) * R, Math.sin(a + b) * R]; face(k, q(-.014, r * .87), q(.014, r * .87), q(.014, r * .94), q(-.014, r * .94), [1, 0, 0]) })
    } else for (const s of [1, -1]) ring(34, a => { const L = [[1.012, .925, .006], [.97, .985, .006], [.84, 1.003, .004], [.6, 1.003, -.03], [.47, 1.003, .03], [.14, 1.003, .006]]; for (let j = 0; j + 1 < L.length; j++) { const [A, B] = [L[j], L[j + 1]], f = j > 3 ? .8 : 1; face(k, at(a + A[2] - e * f, A[0] * s, r * A[1]), at(a + A[2] + e * f, A[0] * s, r * A[1]), at(a + B[2] + e * f, B[0] * s, r * B[1]), at(a + B[2] - e * f, B[0] * s, r * B[1]), j ? [0, Math.cos(a), Math.sin(a)] : [s, 0, 0]) } }, s > 0 ? 0 : PI / 34)
  })
  // the rim: a lip, a band with rivets, then the face
  lx(k, [[q, h * .7], [q * 1.02, h * .84], [q * .985, h * .9], [q * .965, h * .84], [q * .95, h * .5], [q * .9, h * .42]], { n: N, hi: [1] }); lx(k, [[q * .88, -h * .5], [q * .96, -h * .6], [q, -h * .84]], { n: N - 8, m: 'frame' })
  k.one(() => ring(fine ? 40 : 24, a => k.at(h * .6, Math.cos(a) * q * .945, Math.sin(a) * q * .945, () => lx(k, [[.0065, 0], [0, .006]], { n: 4 }))))
  // the spokes, as one casting with real windows
  const T = [[.47, 0, 1], [.565, 0, 1], [.572, .055, .8], [.59, .1, .6], [.62, .135, .42], [.7, .165, .34], [.8, .17, .34], [.84, .15, .4], [.868, .1, .6], [.88, 0, .75], [.905, 0, .7]].map(([t, g, e]) => [t, g * gap, e]).filter((_, i) => fine || ![0, 3, 8].includes(i)), top = t => h * (t < .6 ? .62 : lerp(.62, .5, (t - .6) / .3))
  k.one(() => { for (let i = 0; i < n; i++) {
    const c = (i + .5) * half * 2, U = fine ? [0, .16, .4, .7, 1, 1.3, 1.6, 1.84, 2] : [0, .3, .8, 1.2, 1.7, 2], G = T.map(([t, g, e]) => U.map(u => { const v = Math.min(u, 2 - u), a = c + Math.sign(u - 1) * (1 - v) * (half - g), x = top(t) * lerp(e, 1, Math.sin(v * PI / 2) ** .8); return [x, Math.cos(a) * q * t, Math.sin(a) * q * t] }))
    skin(k, G, [1, 0, 0]); k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m: 'main', top: false, low: false }); for (const j of [0, U.length - 1]) for (let t = 1; t + 2 < T.length; t++) { const a = G[t][j], b = G[t + 1][j], o = [0, Math.cos(c), Math.sin(c)], m = add(a, b), d = unit(sub(m, o.map(x => x * dot(m, o)))); face(k, a, b, [-h * .3, b[1], b[2]], [-h * .3, a[1], a[2]], [0, d[1], d[2]]) } })
    k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m: 'frame', top: false, low: false }); for (let t = 0; t + 1 < T.length; t++) { const p = (j, s) => { const a = c + s * (half - T[j][1]); return [-h * .3, Math.cos(a) * q * T[j][0], Math.sin(a) * q * T[j][0]] }; face(k, p(t, -1), p(t, 1), p(t + 1, 1), p(t + 1, -1), [-1, 0, 0]) } })
  } })
  // the hub
  lx(k, [[q * .48, h * .5], [q * .48, h * .68], [q * .455, h * .76], [q * .24, h * .8], [q * .235, h * .96], [q * .2, h * 1.0], [q * .135, h * 1.0], [q * .125, h * 1.3], [q * .1, h * 1.36], [0, h * 1.36]], { n: N - 10, hi: [1, 3, 7] })
  k.one(() => { ring(n, a => (fine ? nut(k, h * .76, a, q * .405, .014) : k.at(h * .76, Math.cos(a) * q * .405, Math.sin(a) * q * .405, () => lx(k, [[.014, 0], [.013, .012], [0, .014]], { n: 6, m: 'metal' })))); if (fine) ring(n, a => k.at(h * .99, Math.cos(a) * q * .18, Math.sin(a) * q * .18, () => lx(k, [[.008, 0], [0, .008]], { n: 5, m: 'metal' })), .2) }); k.one(() => ring(n, a => k.at(h * .79, Math.cos(a) * q * .34, Math.sin(a) * q * .34, () => brick(k, .014, q * .2, .012), [a, 0, 0]), half))
  if (fine) pipe(k, [[h * 1.3, .016, 0], [h * 1.62, .026, .012], [h * 1.7, 0, .018], [h * 1.62, -.026, .012], [h * 1.3, -.016, 0]], .006, 'metal', 5); lx(k, [[0, -h * .9], [q * .3, -h * .9], [q * .32, -h * .3]], { n: 20, m: 'frame' })
}

const T105 = [1.186, -.067], F105 = [[.70, 1.0], [.651, 1.065], [.579, 1.136], [.479, 1.236], [.365, 1.307], [.166, 1.354], [-.006, 1.404], [-.077, 1.414]], U105 = [[-.077, 1.414], [-.42, 1.65]]
/** A place on the big shield: z along it, x across, h in front of it. */
function on105(z, x = 0, h = 0) { const L = [...F105, [-.42, 1.65], [-.548, 1.747], [-.6, 1.8]]; let i = 0; while (i + 2 < L.length && z < L[i + 1][0]) i++; const [a, b] = [L[i], L[i + 1]], t = (z - a[0]) / (b[0] - a[0]), d = unit([0, a[0] - b[0], b[1] - a[1]]); return { p: [x, lerp(a[1], b[1], t) + d[1] * h, z + d[2] * h], n: d } }
/** The shield: one sheet that is bent over the wheels as two mudguards and leans back over the gun, and the plate that hangs from its front edge. */
function shield105(k) {
  const W = .85, g = .19, th = .008
  // the leaning plate, with the window of the sight and the arch over the tube
  const at = (x, t) => [x, lerp(U105[0][1], U105[1][1], t), lerp(U105[0][0], U105[1][0], t)], arch = Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + PI * i / 8; return at(Math.sin(a) * g, Math.cos(a) * .09) })
  k.one(() => {
  cut(k, [at(-W, 0), ...arch, at(W, 0), at(W, 1), at(-W, 1)], [[at(.33, .2), at(.5, .2), at(.5, .74), at(.33, .74)]], { th, out: [0, .8, .6] })
  bent(k, [[-.42, 1.65], [-.548, 1.747], [-.6, 1.8]], -W, W, th, { wide: [[-W, W], [-W, W], [-W - .015, W + .015]] })
  for (const s of [1, -1]) bent(k, F105, Math.min(s * g, s * W), Math.max(s * g, s * W), th, { soft: true })
  })
  for (const s of [1, -1]) {
    // the outer strip of the mudguard, with a pointed ear behind
    const E = [...F105.map(([z]) => z), -.17, -.25], P = E.map(z => on105(z, 0, .006).p); P.at(-1)[1] += .012; bent(k, P.map(p => [p[2], p[1]]), 0, 0, .007, { soft: true, wide: P.map((_, i) => { const a = .828, b = i === P.length - 1 ? .9 : .94; return [Math.min(s * a, s * b), Math.max(s * a, s * b)] }) })
    for (const x of [.84]) for (let i = 0; i < 12; i++) { const q = on105(lerp(.67, -.2, i / 11), s * x, .011); studs(k, q.p, q.p, 1, q.n, .008) }
    for (let i = 0; i < 14; i++) { const z = lerp(.62, -.52, i / 13); if (z < -.02 || i % 2) { const q = on105(z, s * .25, .001); studs(k, q.p, q.p, 1, q.n, .008) } }
    // thick nuts that hold the stays
    for (const [z, x] of [[.57, .3], [.57, .66], [.1, .26], [.07, .32], [-.3, .25]]) { const q = on105(z, s * x, .001); put(k, q.p, q.n, () => k.lathe([[.017, 0], [.017, .012], [.008, .014], [.008, .022], [0, .022]], { n: 6, m: 'metal' })) }
    for (const z of [.6, .46, .3, .12, -.04]) for (const x of [.55, .6]) { const q = on105(z, s * x, .001); studs(k, q.p, q.p, 1, q.n, .008) }
    studs(k, on105(.685, s * .24, .001).p, on105(.685, s * .62, .001).p, 4, on105(.685).n, .008)
  }
  for (const x of [-.02, .02]) { const a = on105(-.14 - .04, x, .001), b = on105(-.57, x, .001); studs(k, a.p, on105(-.41, x, .001).p, 7, a.n, .008); studs(k, on105(-.45, x, .001).p, on105(-.53, x, .001).p, 2, on105(-.5).n, .008) }
  // the flap of the window stands open to the front
  const f = on105(-.345, .415, .008); put(k, f.p, f.n, () => { k.at(0, 0, 0, () => { k.at(0, .004, -.125, () => box(k, .215, .009, .25, { b: 0 })); studs(k, [-.07, .009, -.03], [-.07, .009, -.22], 3, [0, 1, 0], .007); studs(k, [.07, .009, -.03], [.07, .009, -.22], 3, [0, 1, 0], .007) }, [.3, 0, 0]); k.at(-.1, .002, 0, () => k.rod(.009, .2, { axis: 'x', n: 6, m: 'metal' })) })
  // behind: the arched iron over the tube, the angle iron along the top, the tube on its two stays
  k.one(() => { for (let i = 0; i < 12; i++) { const a = -PI / 2 + PI * i / 12, b = -PI / 2 + PI * (i + 1) / 12, p = q => { const c = at(Math.sin(q) * (g + .012), Math.cos(q) * .1); return [c[0], c[1] - .016 - (1 - Math.cos(q)) * .05, c[2] - .012] }; beam(k, p(a), p(b), .03, .012, { up: [0, .8, .6], b: 0 }) } })
  { const a = on105(-.49, 0, -.026).p; beam(k, [-.78, a[1], a[2]], [.78, a[1], a[2]], .03, .03, { up: [0, .8, .6] }) } const bar1 = on105(-.37, 0, -.045).p; k.at(-.34, bar1[1], bar1[2], () => k.rod(.024, .68, { axis: 'x', m: 'main', n: 12 }))
  k.mirror(() => { beam(k, [.25, 1.24, -.13], [.25, bar1[1] - .01, bar1[2]], .03, .03); beam(k, [.25, 1.17, -.03], [.25, 1.4, -.03], .045, .02) })
  // the hanging plate with its bay, hinges, rivets, the catch and the rod below
  const z = .69, B = [[-.66, .985], [-.2, .985], [-.185, .86], [-.14, .77], [-.06, .722], [.06, .722], [.14, .77], [.185, .86], [.2, .985], [.66, .985], [.66, .56], [.635, .54], [.635, .49], [-.635, .49], [-.635, .54], [-.66, .56]].map(([x, y]) => [x, y, z])
  cut(k, B, [], { th: .008, hi: [12] }); k.mirror(() => {
    k.at(.34, .99, z, () => k.rod(.011, .2, { axis: 'x', m: 'metal', n: 8 })); for (const x of [.26, .32, .6]) studs(k, [x, .94, z], [x, .53, z], 7, [0, 0, 1], .008); for (const x of [.4, .5]) studs(k, [x, .95, z], [x, .51, z], 2, [0, 0, 1], .008)
    pipe(k, [[.45, .5, z - .03], [.5, .62, .4], [.42, .68, .12]], .014, 'main', 7)
  }); k.at(0, .53, z, () => box(k, .05, .09, .03, { b: .006 })); k.at(-.6, .44, z - .03, () => k.rod(.013, 1.2, { axis: 'x', m: 'main', n: 8 }))
}
/** Half the width of the trail over its flanges at z. */
const wide105 = z => lerp(.31, .16, Math.min(1, Math.max(0, (-.6 - z) / 3.3)))
const TOP105 = [[-.72, .625], [-1.37, .497], [-1.84, .406], [-2.39, .284], [-3.2, .132], [-3.67, .08], [-3.91, .06]], LOW105 = [[-.5, .345], [-1.147, .254], [-1.78, .183], [-2.45, .09], [-3.2, .012], [-3.5, .008]]
const along = (L, z) => { let i = 0; while (i + 2 < L.length && z < L[i + 1][0]) i++; const [a, b] = [L[i], L[i + 1]]; return lerp(a[1], b[1], (z - a[0]) / (b[0] - a[0])) }
/** The trail: two riveted girders that run together to one tail; between them, in front, the pit for the gun when it runs back. */
function trail105(k) {
  k.mirror(s => {
    const x = z => wide105(z) - .05, web = [[-.5, .66], ...TOP105, ...[...LOW105].reverse()].map(([z, y]) => [x(z), y, z])
    panel(k, web, { out: [1, 0, 0], th: .01, inner: 'panel' })
    bent(k, TOP105, 0, 0, .012, { wide: TOP105.map(([z]) => [wide105(z) - .085, wide105(z)]) }); bent(k, LOW105.map(([z, y]) => [z, y + .006]), 0, 0, .012, { wide: LOW105.map(([z]) => [wide105(z) - .07, wide105(z) - .005]) })
    for (const [a, b, n] of [[-.8, -1.34, 8], [-1.42, -1.8, 6], [-1.9, -2.36, 7], [-2.46, -3.15, 10]]) { const p = z => [wide105(z) - .022, along(TOP105, z) + .001, z]; studs(k, p(a), p(b), n, [0, 1, .15], .008) }
    for (const [z, w] of [[-1.02, .03], [-1.14, .03], [-1.78, .035], [-2.9, .025]]) beam(k, [x(z) + .018, along(LOW105, z) + .012, z], [x(z) + .018, along(TOP105, z) - .006, z], .034, w, { up: [0, 0, 1], b: 0 })
    for (const [z, l] of [[-2.1, .12], [-2.95 - .12, .1]]) { const y = (along(TOP105, z) + along(LOW105, z)) / 2; put(k, [x(z), y, z], [1, 0, .045], () => k.plate(round([0, l / 2 - .03], .03, -PI / 2, PI / 2, 5).concat(round([0, .03 - l / 2], .03, PI / 2, PI * 1.5, 5)), .003, { m: 'ink', b: 0 }), [0, 0, 1]) }
    // rivets where the girder meets the cheek
    for (const [a, b, n] of [[[-.56, .38], [-.62, .63], 5], [[-.64, .37], [-.72, .58], 4]]) studs(k, [x(a[0]), a[1], a[0]], [x(b[0]), b[1], b[0]], n, [1, 0, 0], .009)
    // the crank with its two arms on the outside, and the seat on its struts
    k.at(.3, .6, -.93, () => { box(k, .1, .05, .09, { b: .008 }); k.at(.08, .02, 0, () => k.rod(.012, .24, { axis: 'x', m: 'metal', n: 8 })); k.at(.22, .02, 0, () => { beam(k, [0, -.07, .03], [0, .07, -.03], .018, .018, { m: 'metal' }); for (const q of [1, -1]) k.at(0, q * .07, -q * .03, () => k.rod(.012, .07, { axis: 'x', m: 'trim', n: 7 })) }) })
    const Z = s > 0 ? -1.38 : -1.3; for (const d of [-.08, .07]) beam(k, [.26, .5, Z + d * 1.4], [.36, .745, Z + d * .4], .022, .03); beam(k, [.27, .34, Z], [.36, .74, Z], .02, .03)
    k.at(.4, .76, Z, () => k.loft([{ y: -.012, p: [[-.16, .09], [-.1, .13], [.08, .14], [.17, .08], [.18, -.02], [.14, -.12], [.03, -.15], [-.08, -.11], [-.15, -.02]] }, { y: .006, p: [[-.17, .1], [-.1, .145], [.09, .155], [.185, .09], [.195, -.02], [.15, -.13], [.03, -.165], [-.09, -.12], [-.165, -.02]] }, { y: .02, p: [[-.15, .08], [-.1, .12], [.08, .13], [.16, .07], [.17, -.02], [.13, -.11], [.03, -.14], [-.08, -.1], [-.14, -.02]], hi: 1 }], { m: 'main' }))
  })
  // the cross walls of the pit, the floor of the tail
  k.at(0, .31, -1.83, () => box(k, .42, .2, .012, { b: 0, m: 'panel' })); bent(k, [[-1.75, .19], [-2.45, .1], [-3.2, .024], [-3.88, .012]], 0, 0, .01, { wide: [-1.75, -2.45, -3.2, -3.88].map(z => [.05 - wide105(z), wide105(z) - .05]), m: 'panel' })
  // the deck: a hatch with two straps, a long hole with a grip across it, the flat tail with its slot
  const d = (z, x) => [x, along(TOP105, z) - .001, z], half = z => wide105(z) - .03, o = (z0, z1, w, n = 5) => [...round([0, z0 - w], w, -PI / 2, PI / 2, n), ...round([0, z1 + w], w, PI / 2, PI * 1.5, n)].map(([x, z]) => d(z, x))
  const P = (a, b, H) => cut(k, [d(a, half(a)), d(a, -half(a)), d(b, -half(b)), d(b, half(b))], H, { out: [0, 1, 0], th: .008 }); P(-1.84, -2.39, []); P(-2.39, -3.2, [o(-2.45, -2.82, .085)]); P(-3.2, -3.67, []); P(-3.67, -3.91, [])
  const n = unit([0, .55, -.122].map((v, i) => (i === 2 ? -.2 : v))); put(k, [0, along(TOP105, -2.1) + .004, -2.1], [0, .976, -.216], () => { k.plate([[-.13, -.16], [.13, -.16], [.16, -.12], [.16, .12], [.13, .16], [-.13, .16], [-.16, .12], [-.16, -.12]], .018, { b: .005 }); for (const x of [-.08, .08]) { k.at(x, .022, 0, () => box(k, .03, .01, .34, { b: 0 })); k.at(x - .025, .026, .16, () => k.rod(.01, .05, { axis: 'x', m: 'metal', n: 7 })) } })
  pipe(k, [[-.09, along(TOP105, -2.52) + .01, -2.52], [-.05, along(TOP105, -2.55) + .035, -2.55], [.05, along(TOP105, -2.6) + .035, -2.6], [.09, along(TOP105, -2.62) + .01, -2.62]], .01, 'metal', 6)
  k.at(0, .094, -3.55, () => k.plate([...round([0, .05], .035, -PI / 2, PI / 2, 4), ...round([0, -.05], .035, PI / 2, PI * 1.5, 4)], .003, { m: 'ink', b: 0 }))
  // the spade is in the ground: the S of its two arms, its pivot and the wings that lie on the earth
  k.at(-.22, .03, -3.43, () => k.rod(.032, .44, { axis: 'x', m: 'metal', n: 12 })); k.mirror(() => {
    flank(k, .185, [[-3.3, .2], [-3.34, .205], [-3.37, .17], [-3.4, .1], [-3.47, .06], [-3.5, .0], [-3.37, .0], [-3.35, .06], [-3.29, .1], [-3.26, .16]], .03); k.at(.2, .17, -3.3, () => k.rod(.02, .05, { axis: 'x', m: 'metal', n: 8 }))
    panel(k, [[.17, .07, -3.47], [.36, .03, -3.49], [.4, .012, -3.66], [.34, .008, -3.86], [.17, .05, -3.84]], { out: [0, 1, 0], th: .012, hi: [1, 2] }); studs(k, [.2, .07, -3.54], [.2, .06, -3.8], 5, [0, 1, 0], .008)
    k.at(.27, .1, -3.2, () => { k.at(-.13, 0, 0, () => k.rod(.022, .14, { axis: 'x', m: 'metal', n: 8 })); beam(k, [0, 0, 0], [0, .05, -.11], .02, .035) })
  }); panel(k, [[-.2, .05, -3.42], [.2, .05, -3.42], [.22, .0, -3.56], [-.22, .0, -3.56]], { out: [0, .7, -.7], th: .012, m: 'panel' })
  // the tow bar of the lorry: a girder on a post, two legs, and the thick ring
  const q = [0, .62, -4.44]; k.at(0, .09, -3.36, () => box(k, .15, .03, .13, { b: .006 })); beam(k, [0, .09, -3.36], [0, .28, -3.36], .08, .07, { up: [0, 0, 1] }); beam(k, [0, .285, -3.33], [0, .645, -4.5], .05, .085); k.mirror(() => { for (const y of [.046, -.046]) beam(k, [.036, .281 + y, -3.35], [.036, .63 + y, -4.4], .022, .016, { b: 0 }); beam(k, [.03, .24, -3.34], [.03, .2, -3.37], .03, .05); beam(k, [.14, .05, -3.9], [.04, .6, -4.42], .04, .055) }); k.at(-.17, .05, -3.9, () => k.rod(.022, .34, { axis: 'x', m: 'metal', n: 8 })); k.at(-.08, .6, -4.43, () => k.rod(.02, .16, { axis: 'x', m: 'metal', n: 8 }))
  beam(k, [0, .645, -4.48], [0, .675, -4.62], .07, .07); k.at(0, .685, -4.7, () => k.lathe([[.045, -.04], [.085, -.045], [.1, -.02], [.1, .02], [.085, .045], [.045, .04], [.045, -.04]], { n: 18, m: 'metal', hi: [2] }), [-.3, 0, 0])
}
/** What stands on the axle and carries the gun: two cheeks that grow out of the trail, the axle with its boxes, the gear and the layer's tools. */
function cheeks105(k) {
  k.mirror(() => {
    // the cheek: a plate with a riveted iron along its edge, the cap over the trunnion
    flank(k, .235, [[-.72, .6], [-.5, .36], [-.2, .38], [.08, .43], [.07, .62], [.02, 1.1], [.0, 1.2], [-.03, 1.255], [-.1, 1.255], [-.14, 1.2], [-.22, 1.08], [-.38, .86], [-.53, .7]], .02, { b: .004 })
    const E = [[-.03, 1.262], [-.11, 1.262], [-.15, 1.2], [-.23, 1.075], [-.39, .855], [-.54, .695], [-.74, .625]].map(([z, y]) => [z, y]); bent(k, E, .195, .285, .012, { soft: true }); for (const [a, b, n] of [[[-.17, 1.17], [-.37, .885], 6], [[-.41, .835], [-.72, .635], 6]]) for (const x of [.215, .265]) studs(k, [x, a[1] + .002, a[0]], [x, b[1] + .002, b[0]], n, unit([0, .55, -.8]), .008)
    k.at(.18, T105[0], T105[1], () => { lx(k, [[.06, 0], [.06, .07], [.068, .075], [.068, .11], [.05, .118], [.03, .118], [.03, .1], [0, .1]], { n: 18, hi: [3] }); }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; studs(k, [.246, T105[0] - .12 + Math.cos(a) * .05, T105[1] + Math.sin(a) * .05], [.246, T105[0] - .12 + Math.cos(a) * .05, T105[1] + Math.sin(a) * .05], 1, [1, 0, 0], .008) }
    for (const z of [-.42, -.3, -.18, -.06]) studs(k, [.246, .46, z], [.246, .64, z + .02], 3, [1, 0, 0], .009)
    // the axle: a box, a tapering arm above it, the brake drum behind the wheel
    k.at(.49, .53, -.05, () => box(k, .5, .155, .2, { b: .015 })); studs(k, [.34, .48, .052], [.68, .48, .052], 5, [0, 0, 1], .01); studs(k, [.34, .48, -.151], [.68, .48, -.151], 5, [0, 0, -1], .01)
    k.loft([{ y: 0, p: [[.28, -.13], [.72, -.11], [.72, .05], [.28, .09]] }, { y: .2, p: [[.28, -.1], [.3, -.1], [.3, .05], [.28, .05]] }].map(r => ({ y: r.y + .6, p: r.p })), {}); k.at(.7, .665, 0, () => lx(k, [[.075, 0], [.062, .1], [.055, .2]], { n: 14 }))
    k.at(.78, .665, 0, () => lx(k, [[.12, 0], [.25, .012], [.268, .02], [.268, .085], [.24, .09]], { n: 28, hi: [2] })); pipe(k, [[.3, .7, -.16], [.55, .72, -.15], [.74, .78, -.09]], .007, 'metal', 5)
    k.at(.66, .78, -.07, () => { box(k, .035, .1, .05, { b: .006 }); k.at(.0, .07, 0, () => k.rod(.01, .09, { axis: 'x', m: 'metal', n: 6 })) })
  })
  // the cross wall in front that ties the cheeks, and the turning box below
  k.at(0, .52, .05, () => box(k, .46, .22, .03, { b: .005 })); k.at(0, .44, -.1, () => box(k, .46, .05, .34, { b: .01 })); k.at(-.25, .92, .0, () => k.rod(.022, .5, { axis: 'x', m: 'main', n: 10 }))
  // the left side: the gear box of the elevation with its wheel, the smaller one of the traverse, the round casing
  k.at(.25, .508, -.46, () => lx(k, [[0, 0], [.15, 0], [.155, .01], [.155, .04], [.145, .05], [.05, .055], [.045, .075], [0, .078]], { n: 26, hi: [3] })); k.at(.28, .843, -.52, () => { box(k, .09, .11, .11, { b: .012 }); k.at(.04, 0, 0, () => k.rod(.02, .1, { axis: 'x', m: 'metal', n: 8 })); k.at(.14, 0, 0, () => { handWheel(k, .14, 'metal', 4); k.at(0, .01, .13, () => k.rod(.011, .07, { axis: 'y', m: 'trim', n: 7 })) }, [0, 0, -PI / 2]) })
  pipe(k, [[.28, .84, -.52], [.29, .68, -.5], [.28, .55, -.46]], .016, 'metal', 7); k.at(.33, .62, -.69, () => { handWheel(k, .12, 'metal', 4); k.at(0, .005, .11, () => k.rod(.01, .06, { axis: 'y', m: 'trim', n: 7 })); k.at(0, -.06, 0, () => k.rod(.014, .07, { axis: 'y', m: 'metal', n: 7 })) }, [-1.25, 0, 0]); pipe(k, [[.33, .6, -.63], [.33, .56, -.3], [.32, .55, -.14]], .014, 'metal', 7)
  // the sight: a bracket with two windows, a drum, the periscope and its pad
  cut(k, [[-.14, 1.12], [-.2, 1.25], [-.34, 1.18], [-.5, 1.27], [-.56, 1.27], [-.58, 1.2], [-.46, 1.1], [-.3, .98], [-.18, 1.0]].map(([z, y]) => [.33, y, z]), [[[-.19, 1.16], [-.22, 1.05], [-.28, 1.03], [-.27, 1.13]], [[-.32, 1.13], [-.33, 1.05], [-.42, 1.12], [-.46, 1.19]]].map(h => h.map(([z, y]) => [.33, y, z])), { out: [1, 0, 0], th: .03 })
  k.at(.28, 1.07, -.16, () => box(k, .1, .07, .07, { b: .01 })); k.at(.31, 1.3, -.56, () => { lx(k, [[0, 0], [.08, 0], [.085, .006], [.085, .05], [.076, .056], [0, .056]], { n: 22, hi: [3] }); k.at(.05, 0, 0, () => k.rod(.02, .05, { axis: 'x', m: 'metal', n: 10 })); k.at(.028, .08, 0, () => { k.lathe([[.034, 0], [.034, .05], [.022, .055], [.02, .11], [.03, .115], [.03, .165], [.02, .18], [0, .18]], { m: 'frame', n: 12, hi: [1] }); k.at(0, .14, .02, () => lz(k, [[0, 0], [.02, 0], [.022, .03], [0, .03]], { m: 'glass', n: 10 })); k.at(0, .03, -.1, () => lz(k, [[0, 0], [.02, 0], [.017, .02], [.012, .09]], { m: 'frame', n: 10 })) }) })
}
/** The cradle: z = 0 the axle, y = the height with the gun level. A riveted box under the tube that ends behind as an open trough, and the two toothed arcs. */
function cradle105(k) {
  const Y = T105[0] + .035, body = [[.172, -.1], [.172, -.19], [.15, -.235], [.115, -.28], [.05, -.305], [-.05, -.305], [-.115, -.28], [-.15, -.235], [-.172, -.19], [-.172, -.1]].map(([x, y]) => [x, y + Y])
  bar(k, body, -.33, 1.24, { b: .006 }); bar(k, body.filter((_, i) => i < 2 || i > 7), 1.2, 1.4, { b: .006 })
  // the front cover: a flap with round sides
  k.loft([{ y: Y - .185, p: [[-.165, 1.39], [.165, 1.39], [.16, 1.44], [.12, 1.475], [-.12, 1.475], [-.16, 1.44]] }, { y: Y - .115, p: [[-.165, 1.39], [.165, 1.39], [.16, 1.44], [.12, 1.475], [-.12, 1.475], [-.16, 1.44]] }, { y: Y - .095, p: [[-.16, 1.39], [.16, 1.39], [.15, 1.425], [.11, 1.455], [-.11, 1.455], [-.15, 1.425]], hi: 1 }], {})
  k.at(0, Y - .245, 1.25, () => { box(k, .2, .09, .05, { b: .01 }); for (const x of [-.05, .05]) k.at(x, .0, .03, () => lz(k, [[.016, 0], [.014, .014], [0, .016]], { n: 6, m: 'metal' })) })
  k.mirror(() => {
    // the cover strip along the top edge with its rivets, two rows below, and the iron the tube slides on
    k.at(.177, Y - .122, .535, () => box(k, .012, .05, 1.77, { b: 0 })); k.at(.13, Y - .094, .5, () => box(k, .07, .018, 1.78, { b: 0 })); studs(k, [.184, Y - .122, 1.38], [.184, Y - .122, -.3], 27, [1, 0, 0], .0095); studs(k, [.173, Y - .168, 1.36], [.173, Y - .168, 1.06], 4, [1, 0, 0], .0095)
    for (const [z, y] of [[.98, -.185], [.9, -.205], [.9, -.165], [.8, -.185], [.72, -.205], [.72, -.165], [.62, -.185]]) studs(k, [.174, Y + y, z], [.174, Y + y, z], 1, [1, 0, .0], .0095); k.at(.166, Y - .225, .8, () => box(k, .006, .006, .4, { m: 'ink', b: 0 }), [0, 0, .5])
    k.at(.178, Y - .17, .42, () => flank(k, 0, [[-.06, .03], [.07, .03], [.07, -.0], [-.02, -.05], [-.06, -.03]], .012, { b: 0 }))
    // the saddle with two holes behind, and the eye for the lock on the road
    const P = [[-1.34, -.11], [-1.6, -.11], [-1.6, -.27], [-1.56, -.3], [-1.53, -.375], [-1.47, -.375], [-1.44, -.3], [-1.34, -.28]].map(([z, y]) => [.188, Y + y, z]), H = (z, y, r) => round([0, 0], r, 0, PI * 2 * 11 / 12, 11).map(([a, b]) => [.188, Y + y + b, z + a]); cut(k, P, [H(-1.41, -.2, .026), H(-1.53, -.2, .026), H(-1.5, -.34, .018)], { out: [1, 0, 0], th: .012 })
    // the toothed arc
    const a0 = 1.72, a1 = 2.32, c = (r, a) => [T105[1] - Math.sin(a) * r, T105[0] + Math.cos(a) * r]; flank(k, .1, [...Array.from({ length: 9 }, (_, i) => c(.815, lerp(a0, a1, i / 8))), c(.88, a1), c(.93, a1 - .12), c(1.0, a1 - .3), c(1.05, a0 + .12), c(1.06, a0)], .03, { b: 0 }); k.one(() => { for (let i = 0; i < 22; i++) { const a = lerp(a0 + .02, a1 - .02, i / 21), [z, y] = c(.806, a); k.at(.1, y, z, () => brick(k, .03, .012, .02, { m: 'metal' }), [a - PI / 2, 0, 0]) } })
    const w = [c(.9, 1.84), c(.97, 1.84), c(.95, 2.02), c(.9, 2.1)].map(([z, y]) => [.1162, y, z]); panel(k, w, { m: 'ink', out: [1, 0, 0], th: .002 })
    k.at(0, T105[0], T105[1], () => lx(k, [[.045, .14], [.045, .2]], { n: 14, m: 'metal' }))
  })
  // the trough
  const line = [[.215, -.1], [.17, -.1], [.17, -.2], [.13, -.29], [0, -.305], [-.13, -.29], [-.17, -.2], [-.17, -.1], [-.215, -.1]]
  gutter(k, line.map(([x, y]) => [x, y + Y]), -1.72, -.33, .01, { soft: false }); k.mirror(() => { panel(k, [[.17, Y - .1, -1.72], [.17, Y - .1, -1.86], [.17, Y - .135, -1.87], [.17, Y - .26, -1.72]], { out: [1, 0, 0], th: .01 }); k.at(.19, Y - .1, -1.79, () => box(k, .05, .01, .15, { b: 0 })); studs(k, [.195, Y - .094, -.9], [.195, Y - .094, -1.84], 14, [0, 1, 0], .007) })
}
/** The tube and the breech: all that runs back at a shot. */
function tube105(k) {
  const Y = T105[0] + .035; k.at(0, Y, 0, () => {
    gunTube(k, [[-.35, .128], [.27, .128], [.28, .1265], [.95, .117], [.955, .125], [.985, .125], [.99, .106], [2.33, .0775], [2.34, .081], [2.36, .081]], { bore: .0525, n: 26 })
    k.at(0, -.098, .34, () => box(k, .2, .05, 1.34, { b: .006 })); k.at(.0, .117, .8, () => box(k, .03, .012, .05, { b: 0 }))
    // the breech ring: round above, flat below, its back slopes down
    lz(k, [[.13, -.36], [.172, -.35], [.18, -.36], [.18, -.43], [.172, -.44]], { n: 26, hi: [2] }); k.at(0, -.09, -.5, () => box(k, .33, .1, .34, { b: .01 }))
    const S = [[-.43, 1, .17, .17], [-.6, .96, .17, .168], [-.68, .8, .168, .155], [-.78, .45, .166, .1], [-.86, .25, .165, .055]], G = S.map(([z, e, w, t]) => Array.from({ length: 15 }, (_, i) => { const a = lerp(-PI * .62, PI * .62, i / 14), c = Math.cos(a), s = Math.sin(a), b = e, f = v => Math.sign(v) * Math.abs(v) ** lerp(.35, 1, b); return [f(s) * w, Math.max(-.1, (c > 0 ? f(c) * t : c * .2)), z] })); skin(k, G, [0, 1, 0]); bar(k, G.at(-1).map(([x, y]) => [x, y]), -.875, -.855, { b: 0 })
    // the carrier of the screw, its three hinges on the right, the firing lock, the lever with its knob on the left
    bar(k, [[.155, .055], [.162, .03], [.162, -.1], [.12, -.118], [.1, -.14], [.05, -.13], [0, -.145], [-.05, -.13], [-.1, -.14], [-.162, -.1], [-.162, .03], [-.155, .055]], -.955, -.872, { b: .008 }); k.at(0, .06, -.9, () => box(k, .3, .016, .05, { b: .004 }))
    k.at(-.01, -.03, -.965, () => { lz(k, [[0, -.02], [.05, -.018], [.055, 0], [.03, .01]], { n: 14, m: 'metal' }); box(k, .1, .05, .045, { m: 'frame', b: .008 }); k.at(.06, -.02, -.01, () => k.rod(.01, .09, { axis: 'x', m: 'metal', n: 7 })); k.at(0, -.1, -.01, () => k.rod(.011, .09, { axis: 'y', m: 'trim', n: 7 })) }); pipe(k, [[-.11, -.05, -.97], [-.02, -.07, -.98], [.08, -.06, -.97]], .014, 'frame', 6)
    for (const y of [-.07, -.02, .03]) k.at(-.175, y - .02, -.89, () => k.rod(.024, .04, { axis: 'y', m: 'main', n: 10 })); k.at(-.175, -.1, -.89, () => k.rod(.01, .17, { axis: 'y', m: 'metal', n: 6 }))
    beam(k, [.168, -.06, -.91], [.172, .1, -.9], .02, .035, { m: 'main' }); k.at(.172, .1, -.9, () => k.lathe([[.014, 0], [.022, .015], [.022, .06], [.012, .078], [0, .08]], { n: 10, m: 'metal', soft: true }))
  })
}

// Cannone da 105/28 on the rubber tyres of the lorry tow, as the German coast and field batteries fired it at Nettuno and Anzio early in 1944 (10.5 cm K 338(i)): a shield bent over both wheels like one pair of mudguards, with a plate that hangs from it; cast wheels with ten fat spokes; the tube on a long riveted box; one box trail, open in front so that the gun can run back into it, with the tow bar folded up behind.
models['it-gun-105-28'] = {
  family: 'it-gun-105-28', real: true, paint: VERDE, paints: { dak: SABBIA },
  build(rig) {
    const up = .26, [ty, tz] = T105, end = 2.36 - tz
    roll(rig, [[.98, 0, .665, .3]], (k, r, w) => castWheel(k, r, w, { rim: .845, gap: 1.13 }), { steer: 99 })
    rig.add('body', null, k => real(k, () => trail105(k))); const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { cheeks105(k); shield105(k) }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, ty, tz, () => k.at(0, -ty, -tz, () => { cradle105(k); k.moving('recoil', [0, 0, 0], () => tube105(k)) }), [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (ty + end * Math.sin(up) + .035 * Math.cos(up)) * M, (tz + end * Math.cos(up) - .035 * Math.sin(up)) * M]] }; return { tur }
  },
}

// ================================================================ the 210 mm howitzer 210/22
// z = 0 the pivot of the two bogies; the upper carriage turns around z = Z210
const T210 = [1.646, -1.724], Z210 = -1.2, B210 = 1.69, W210 = [[-.6, .485], [.642, .485]]
/** One bogie (the left one): two wheels on a triangular beam that rocks on the axle, a mudguard over each. */
function bogie210(k) {
  const y = .485, C = (z, r, a) => [z + Math.sin(a) * r, y + Math.cos(a) * r]
  for (const x of [1.185, .845]) {
    const P = [[-.67, .42], [.71, .42], [.74, .47], [.72, .56], [.68, .58], [.17, .9], [-.13, .9], [-.64, .58], [-.68, .56], [-.7, .47]].map(([z, y]) => [x, y, z]), hole = z => round([0, 0], 1, 0, PI * 2 * 11 / 12, 11).map(([a, b]) => [x, .6 + b * .07, z + a * .047])
    cut(k, P, [hole(-.3), hole(.34)], { out: [x > 1 ? 1 : -1, 0, 0], th: .016 }); if (x < 1) continue
    for (const [a, b] of [[[-.68, .575], [-.14, .905]], [[.18, .905], [.72, .575]], [[-.68, .42], [.72, .42]]]) beam(k, [x + .008, a[1], a[0]], [x + .008, b[1], b[0]], .05, .018, { up: [0, 1, 0], b: 0 })
    for (const [z] of W210) k.at(x - .02, y, z, () => lx(k, [[.1, 0], [.1, .05], [.085, .065], [.05, .07], [.05, .09], [0, .094]], { n: 18, hi: [2] })); k.at(x - .01, .695, 0, () => { lx(k, [[.22, 0], [.22, .03], [.205, .045], [.165, .05], [.16, .085], [.14, .1], [0, .104]], { n: 28, hi: [2, 5] }); for (const z of [-.06, .06]) k.at(.1, .02, z, () => lx(k, [[.024, 0], [.024, .014], [.014, .02], [0, .022]], { n: 8, m: 'metal' })); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; k.at(.045, Math.cos(a) * .186, Math.sin(a) * .186, () => lx(k, [[.016, 0], [.016, .012], [0, .014]], { n: 6, m: 'metal' })) } })
  }
  for (const [z] of W210) k.at(.83, y, z, () => k.rod(.05, .36, { axis: 'x', m: 'metal', n: 12 }))
  k.at(.3, .695, 0, () => k.rod(.12, .88, { axis: 'x', m: 'main', n: 18 }))
  for (const [z, a0, a1] of [[.642, 1.75, -.96], [-.6, .96, -1.75]]) { const L = Array.from({ length: 15 }, (_, i) => C(z, .555, lerp(a0, a1, i / 14))); bent(k, L, .855, 1.15, .01, { soft: true }); for (const x of [.86, 1.145]) { const Q = a => { const [q, h] = C(z, .551, a); return [x, h, q] }; k.one(() => { for (let i = 0; i < 9; i++) beam(k, Q(lerp(a0, a1, i / 9)), Q(lerp(a0, a1, (i + 1) / 9)), .008, .024, { up: [0, Math.cos(lerp(a0, a1, (i + .5) / 9)), Math.sin(lerp(a0, a1, (i + .5) / 9))], b: 0 }) }) } }
  beam(k, [1.16, .56, -.62], [1.15, 1.0, -.82], .012, .035, { b: 0 }); beam(k, [1.16, .56, .66], [1.15, 1.0, .86], .012, .035, { b: 0 })
  // the toothed quadrant by which the bogie is raised and lowered
  const O = []; for (let i = 0; i <= 22; i++) { const a = lerp(-.9, 2.1, i / 22); O.push([Math.sin(a) * .345, .695 + Math.cos(a) * .345]); if (i < 22) { const b = a + .05, c = a + .09; O.push([Math.sin(b) * .345, .695 + Math.cos(b) * .345], [Math.sin(c) * .315, .695 + Math.cos(c) * .315]) } } O.push([.1, .57], [-.1, .6]); flank(k, .54, O, .13, { b: 0 })
  k.at(.46, .695, 0, () => lx(k, [[0, 0], [.16, 0], [.16, .17], [0, .17]], { n: 20 }))
}
/** The lower carriage on its platform, with the air tank in front. */
function lower210(k) {
  // the plate on the ground, its two webs and the rings in front
  k.at(0, 0, -.97, () => k.plate([[-.5, -.85], [.5, -.85], [.62, -.7], [.62, .72], [.5, .85], [-.5, .85], [-.62, .72], [-.62, -.7]], .085, { b: .012 })); studs(k, [.57, .086, -1.6], [.57, .086, -.3], 9, [0, 1, 0], .014); studs(k, [-.57, .086, -1.6], [-.57, .086, -.3], 9, [0, 1, 0], .014)
  k.mirror(() => {
    flank(k, .46, [[-1.6, .085], [-1.56, .7], [-.98, .7], [-.8, .5], [-.14, .13], [-.14, .085]], .03, { b: 0 }); beam(k, [.46, .7, -.97], [.46, .5, -.79], .1, .02, { b: 0 }); beam(k, [.46, .5, -.79], [.46, .13, -.13], .1, .02, { b: 0 }); studs(k, [.477, .15, -1.5], [.477, .62, -1.5], 6, [1, 0, 0], .013); studs(k, [.477, .13, -1.4], [.477, .13, -.3], 9, [1, 0, 0], .013)
    k.at(.58, .1, -.1, () => k.rod(.05, .09, { axis: 'z', m: 'main', n: 12 })); for (const y of [.09, .17]) pipe(k, [[.4, y - .035, -.1], [.4, y - .04, -.05], [.4, y, -.03], [.4, y + .04, -.05], [.4, y + .035, -.1]], .012, 'metal', 6)
    flank(k, .17, [[-1.52, .75], [-1.64, .7], [-1.73, .52], [-1.76, .3], [-1.78, .085], [-1.52, .085]], .025, { b: 0 })
  })
  // the body: the seat of the pivot behind, the arm to the axle in front
  k.at(0, 0, 0, () => k.loft([{ y: .085, p: [[-.43, -1.5], [.43, -1.5], [.43, -.95], [-.43, -.95]] }, { y: .6, p: [[-.43, -1.52], [.43, -1.52], [.43, -.9], [-.43, -.9]] }, { y: .752, p: [[-.43, -1.6], [.43, -1.6], [.43, -.85], [-.43, -.85]] }], {})); k.at(0, .7, -.3, () => box(k, .84, .26, 1.2, { b: .02 })); k.at(0, .55, -.3, () => box(k, .5, .2, 1.1, { b: .02, m: 'panel' })); k.at(0, .81, .36, () => box(k, .84, .05, .4, { b: .01 })); k.at(0, .6, .46, () => box(k, .74, .25, .1, { b: .012 }))
  for (const x of [-.3, -.1, .1, .3]) studs(k, [x, .52, .511], [x, .7, .511], 3, [0, 0, 1], .013)
  k.mirror(() => { k.at(.39, .67, .5, () => { box(k, .13, .15, .1, { b: .012 }); k.at(0, -.13, 0, () => box(k, .05, .16, .06, { b: .008 })) }); pipe(k, [[.45, .85, .44], [.5, .6, .52], [.53, .3, .5], [.49, .28, .46]], .013, 'metal', 6) })
  // the tank for the brakes, its straps and its valve
  k.at(-.42, 1.0, .4, () => lx(k, [[0, 0], [.07, .004], [.115, .03], [.127, .07], [.127, .77], [.115, .81], [.07, .836], [0, .84]], { n: 20 })); k.mirror(() => k.at(.22, .99, .4, () => lx(k, [[.131, 0], [.131, .035]], { n: 24 }))); k.at(0, .87, .4, () => box(k, .7, .04, .16, { b: .006 }))
  k.at(.06, 1.13, .36, () => { box(k, .12, .05, .06, { m: 'frame', b: .008 }); k.at(.02, .05, 0, () => k.rod(.014, .06, { axis: 'y', m: 'metal', n: 8 })); k.at(-.04, .04, 0, () => k.rod(.01, .05, { axis: 'y', m: 'metal', n: 8 })) }); pipe(k, [[.12, 1.15, .36], [.3, 1.17, .34], [.38, 1.1, .3], [.4, .9, .28]], .011, 'metal', 6); pipe(k, [[0, 1.14, .36], [-.14, 1.16, .3], [-.24, 1.05, .2]], .011, 'metal', 6)
  // the ring the upper carriage turns on
  k.at(0, 0, Z210, () => k.lathe([[.46, .75], [.47, .76], [.47, .8], [.44, .81], [.44, .85]], { n: 32, hi: [1] }))
}
/** One trail (the left one), from its hinge outward: a riveted box that gets low after the bend, six slots, and the plate at its end that angle irons nail to the ground. */
function trail210(k) {
  const L = 3.8, top = d => (d < .92 ? .735 : lerp(.735, .36, (d - .92) / (L - .92))), low = d => (d < .92 ? .17 : lerp(.17, .2, (d - .92) / (L - .92))), w = d => lerp(.15, .1, d / L), D = [0, .92, L]
  k.at(.6, 0, -1.33, () => {
    for (const s of [1, -1]) {
      const P = [...D.map(d => [s * w(d), top(d), -d]), ...[...D].reverse().map(d => [s * w(d), low(d), -d])], H = []; for (let i = 0; i < 6; i++) { const d = 1.02 + i * .47, y = (top(d) + low(d)) / 2, f = -.065 * (d > .92 ? 1 : 0), e = (a, b) => [s * w(d - a), y + b + a * f * -1, -(d - a)]; H.push([...round([.045, 0], .032, 0, PI, 4).map(([a, b]) => e(a, b)), ...round([-.045, 0], .032, PI, PI * 2, 4).map(([a, b]) => e(a, b))]) }
      cut(k, P, H, { out: [s, 0, 0], th: .01 })
      // rivets: along both edges and in the quarter next to the hinge
      const q = (d, t) => [s * (w(d) + .001), lerp(low(d), top(d), t), -d], N = [s, 0, 0]; for (const t of [.06, .94]) { studs(k, q(.1, t), q(.9, t), 9, N, .012); studs(k, q(.98, t), q(3.7, t), 23, N, .012) } for (const t of [.22, .4, .58, .76]) studs(k, q(t > .3 && t < .7 ? .15 : .1, t), q(.82, t), 7, N, .012); for (let i = 0; i < 5; i++) for (const a of [-.06, .06]) studs(k, q(1.255 + i * .47 + a, .25), q(1.255 + i * .47 + a, .75), 3, N, .011)
    }
    const way = d => [[-w(d) - .012, w(d) + .012]][0]; for (const [f, o] of [[top, 0], [low, 1]]) bent(k, (o ? [...D].reverse() : D).map(d => [o ? -d : -d, f(d) + (o ? -.012 : .012)]).sort((a, b) => (o ? a[0] - b[0] : b[0] - a[0])), 0, 0, .012, { wide: (o ? [...D].reverse() : D).map(way) }); for (const s of [1, -1]) { studs(k, [s * .1, .748, -.12], [s * .1, .748, -.88], 8, [0, 1, 0], .012); studs(k, [s * .095, top(1) + .013, -1], [s * .075, top(3.6) + .013, -3.6], 18, [0, 1, .13], .012) }
    k.at(0, .46, -.01, () => box(k, .29, .54, .02, { b: 0, m: 'panel' })); k.at(0, .775, -.62, () => { k.lathe([[.07, -.03], [.07, .01], [.05, .02], [.03, .03], [.03, .08], [0, .08]], { n: 14, m: 'metal' }); beam(k, [0, .06, 0], [.0, .1, .26], .03, .03, { m: 'metal' }) })
    // the hinge: two eyes on a thick pin
    k.at(0, .1, .02, () => k.rod(.05, .7, { axis: 'y', m: 'metal', n: 14 })); for (const y of [.2, .46, .7]) k.at(0, y, .02, () => k.lathe([[.085, -.05], [.09, -.04], [.09, .04], [.085, .05]], { n: 18, hi: [2] }))
    // the plate: half an eight-sided dish, flat side to the gun
    k.at(0, 0, -L - .06, () => {
      const E = [[.68, .34], [-.68, .34], [-.68, -.06], [-.34, -.44], [.34, -.44], [.68, -.06]]
      k.at(0, .195, 0, () => k.plate(E, .018, { b: .004 })); k.at(0, .01, 0, () => k.plate(E.map(([x, z]) => [x * 1.02, z * 1.02]), .012, { b: 0 }))
      for (let i = 0; i < 6; i++) { const [a, b] = [E[i], E[(i + 1) % 6]], n = unit([-(b[1] - a[1]), 0, b[0] - a[0]].map((v, j, A) => v)), o = dot(n, [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]) < 0 ? n.map(x => -x) : n, at = (t, y) => [lerp(a[0], b[0], t) * .99, y, lerp(a[1], b[1], t) * .99], slant = i === 2 || i === 4, hole = t => round([0, 0], .052, 0, PI * 2 * 11 / 12, 11).map(([u, v]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return at(t + u / l, .105 + v) })
        cut(k, [at(0, .02), at(1, .02), at(1, .196), at(0, .196)], slant ? [hole(.25), hole(.75)] : [], { out: o, th: .012 })
        if (slant) { const p = (t, h) => at(t, .2).map((v, j) => v + o[j] * h); k.one(() => { beam(k, p(.36, 0), p(.36, .06), .016, .016, { b: 0 }); beam(k, p(.36, .06), p(.64, .06), .016, .016, { b: 0 }); beam(k, p(.64, .06), p(.64, 0), .016, .016, { b: 0 }) }) } if (i === 3) for (const t of [.42, .58]) beam(k, at(t, .03).map((v, j) => v + o[j] * .012), at(t, .19).map((v, j) => v + o[j] * .012), .03, .03, { b: 0 }) }
      // the joint of the trail on it
      k.at(0, .235, .12, () => { box(k, .24, .05, .2, { b: .008 }); k.at(0, .06, -.02, () => k.lathe([[.085, -.05], [.09, .04], [.06, .05], [.055, .1], [0, .11]], { n: 16, hi: [1] })) }); beam(k, [0, .29, .3], [0, .3, .1], .16, .1)
      // the stakes: thick angle irons with holes in both legs, driven through the plate
      for (const [x, z, a] of [[.58, .06, 1.35], [.47, -.14, .8], [.3, .08, .9], [0, -.33, 0], [-.27, .03, -.8], [-.43, -.17, -.75], [-.57, .03, -1.3]]) k.at(x, .2, z, () => stake210(k), [0, a + PI, 0])
    })
  }, [0, -.733, 0])
}
/** One angle iron, .52 above the plate, its corner outward (+Z): a strip of holes in each leg. */
function stake210(k) {
  const h = .53, t = .016, w = .125; k.loft([{ y: 0, p: [[0, .03], [w, -.07], [w - t, -.082], [0, .006], [t - w, -.082], [-w, -.07]] }, { y: h - .03, p: [[0, .03], [w, -.07], [w - t, -.082], [0, .006], [t - w, -.082], [-w, -.07]] }, { y: h, p: [[0, .03], [w * .8, -.05], [w * .8 - t, -.06], [0, .006], [t - w * .8, -.06], [-w * .8, -.05]] }], { m: 'main' })
  k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const n = unit([s * .1, 0, .125]), m = unit([s * .1, 0, .125].map(x => -x)); for (const [d, q] of [[n, .002], [m, t + .002]]) put(k, [s * .066 + (q > .01 ? -n[0] * t : 0) + d[0] * .002, .06 + i * .078, -.023 + (q > .01 ? -n[2] * t : 0) + d[2] * .002], d, () => { k.loft([{ y: 0, p: [[0, 0]] }], { m: 'ink', top: false, low: false }); const c = i => [Math.sin(i * PI / 3) * .018, 0, Math.cos(i * PI / 3) * .018]; for (let i = 1; i < 5; i++) k.tri(c(0), c(i), c(i + 1), [0, 1, 0]) }) } })
}
/** The upper carriage: two cheeks on the ring, the equilibrators in front, the wheels and the gear of the layers. z runs as on the whole gun. */
function upper210(k) {
  const back = [[-1.33, .93], [-1.55, 1.13], [-1.76, 1.33], [-1.87, 1.53], [-1.86, 1.68], [-1.8, 1.765]], P = [...back, [-1.72, 1.79], [-1.62, 1.765], [-1.52, 1.68], [-.62, 1.16], [-.54, 1.08], [-.54, .96], [-.6, .93]]
  k.at(0, .875, Z210, () => k.lathe([[.47, -.02], [.5, -.01], [.5, .03], [.47, .05], [0, .05]], { n: 32, hi: [1] })); k.at(0, .96, -.95, () => box(k, .9, .05, .8, { b: .01 }))
  k.mirror(() => {
    const x = .47; flank(k, x, P, .024, { b: 0 }); const E = [...back.slice(1), [-1.72, 1.795], [-1.62, 1.77], [-1.51, 1.685], [-.615, 1.167], [-.535, 1.08], [-.535, .95]]; k.one(() => { for (let i = 0; i + 1 < E.length; i++) beam(k, [x, E[i][1], E[i][0]], [x, E[i + 1][1], E[i + 1][0]], .1, .016, { up: unit([0, E[i + 1][0] - E[i][0], E[i][1] - E[i + 1][1]]), b: 0 }) }); beam(k, [x, .93, -1.33], [x, .93, -.55], .1, .02, { b: 0 })
    for (const [a, b, n] of [[[-1.45, 1.6], [-.7, 1.165], 9], [[-1.25, .97], [-.62, .97], 7]]) studs(k, [x + .013, a[1], a[0]], [x + .013, b[1], b[0]], n, [1, 0, 0], .012)
    k.at(.4, T210[0], T210[1], () => lx(k, [[.14, .06], [.14, .11], [.125, .125], [.09, .13], [.085, .16], [.06, .17], [0, .17]], { n: 22, hi: [2] })); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(.525, T210[0] + Math.cos(a) * .107, T210[1] + Math.sin(a) * .107, () => lx(k, [[.013, 0], [.013, .012], [0, .013]], { n: 6, m: 'metal' })) }
    // the bracket in front that carries the equilibrator, with its open triangle
    for (const q of [.34, .53]) { beam(k, [q, 1.285, -.95], [q, 1.285, -.2], .025, .04, { b: 0 }); beam(k, [q, 1.285, -.21], [q, .95, -.47], .025, .045, { b: 0 }); beam(k, [q, 1.27, -.23], [q, 1.12, -.56], .025, .035, { b: 0 }); k.at(q, 1.11, -.53, () => box(k, .025, .33, .05, { b: 0 })) } k.at(.435, 1.3, -.3, () => box(k, .22, .03, .1, { b: .006 })); k.at(.435, 1.3, -.7, () => box(k, .22, .03, .1, { b: .006 }))
    // the equilibrator: a thick cylinder with a bolted lid, rods behind
    k.at(.4, 1.43, 0, () => { lz(k, [[0, -.86], [.1, -.86], [.115, -.845], [.115, .01], [.105, .03], [0, .03]], { n: 20 }); for (const z of [-.5, -.23]) lz(k, [[.114, z], [.121, z + .003], [.121, z + .032], [.114, z + .035]], { n: 20 }); lz(k, [[.07, .028], [.072, .05], [.06, .056], [0, .056]], { n: 18, hi: [1] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(Math.cos(a) * .092, Math.sin(a) * .092, .028, () => lz(k, [[.0095, 0], [0, .012]], { n: 4, m: 'metal' })) } }); for (const q of [-.02, .025]) k.at(q, -.02, .055, () => lz(k, [[.013, 0], [.013, .02], [0, .022]], { n: 6, m: 'metal' })); k.at(0, 0, -1.25, () => lz(k, [[.035, 0], [.035, .4]], { n: 10, m: 'metal' })) })
  })
  // the wall between the cheeks and the shaft of the elevating pinions
  k.at(0, 1.12, -.62, () => box(k, .9, .3, .03, { b: .006, m: 'panel' })); k.at(-.46, 1.1, -1.12, () => k.rod(.05, .92, { axis: 'x', m: 'metal', n: 12 }))
  // right: the big wheel with six spokes, the round gear case with a box on it, the arc with the degrees
  k.at(-.49, 1.09, -1.15, () => k.at(0, 0, 0, () => { lx(k, [[.2, 0], [.205, .01], [.205, .07], [.19, .085], [.06, .09], [.055, .11], [0, .112]], { n: 30, hi: [3] }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(.085, Math.cos(a) * .165, Math.sin(a) * .165, () => lx(k, [[.011, 0], [.011, .01], [0, .011]], { n: 6, m: 'metal' })) } }, [0, 0, PI])); k.at(-.55, 1.33, -1.13, () => box(k, .12, .22, .17, { b: .012 })); k.at(-.49, 1.168, -1.47, () => lx(k, [[.1, 0], [.1, -.06], [.05, -.07], [.04, -.15]].reverse(), { n: 14 }))
  k.at(-.64, 1.168, -1.47, () => { handWheel(k, .262, 'main', 6); k.at(0, .01, 0, () => k.lathe([[.045, -.03], [.045, .03], [0, .035]], { n: 12 })); k.at(0, .01, .245, () => k.rod(.014, .1, { axis: 'y', m: 'trim', n: 8 })) }, [0, 0, PI / 2])
  const arc = (r0, r1, a0, a1, n = 8) => [...Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [T210[1] - Math.sin(a) * r1, T210[0] + Math.cos(a) * r1] }), ...Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a1, a0, i / n); return [T210[1] - Math.sin(a) * r0, T210[0] + Math.cos(a) * r0] })]; flank(k, -.545, arc(.2, .27, 1.1, 2.3), .016, { b: 0 }); k.one(() => { for (let i = 0; i < 9; i++) { const a = lerp(1.16, 2.24, i / 8); put(k, [-.5535, T210[0] + Math.cos(a) * .24, T210[1] - Math.sin(a) * .24], [-1, 0, 0], () => k.plate([[-.003, -.018], [.003, -.018], [.003, .018], [-.003, .018]], .002, { m: 'ink', b: 0 }), [0, Math.cos(a), -Math.sin(a)]) } })
  k.at(-.57, T210[0], T210[1], () => lx(k, [[0, -.17], [.02, -.17], [.024, -.06], [.05, -.05], [.06, 0]], { n: 12, m: 'metal' }))
  // left: the wheel with four spokes on its shaft, the sight on the trunnion, the flat wheel of the traverse, the frame for the feet
  k.at(.5, 1.36, -1.47, () => { k.rod(.045, .1, { axis: 'x', m: 'main', n: 12 }); k.at(.14, 0, 0, () => { handWheel(k, .17, 'metal', 4); k.at(0, .01, .16, () => k.rod(.012, .09, { axis: 'y', m: 'trim', n: 8 })) }, [0, 0, -PI / 2]) }); pipe(k, [[.56, 1.36, -1.47], [.56, 1.34, -1.1]], .035, 'main', 10); k.at(.55, 1.34, -1.08, () => box(k, .1, .1, .1, { b: .014 })); pipe(k, [[.52, 1.07, -1.02], [.53, 1.14, -1.1], [.53, 1.22, -1.06], [.53, 1.22, -.95]], .018, 'metal', 7)
  k.at(.57, T210[0], T210[1] + .02, () => { k.at(0, .1, 0, () => box(k, .09, .16, .12, { b: .012 })); k.at(.0, .18, 0, () => { k.lathe([[.045, 0], [.045, .05], [.028, .06], [.026, .14], [.04, .15], [.04, .22], [.024, .24], [0, .24]], { m: 'frame', n: 14, hi: [1, 5] }); k.at(0, .185, .03, () => lz(k, [[0, 0], [.026, 0], [.028, .03], [0, .03]], { m: 'glass', n: 10 })); k.at(0, .05, -.13, () => lz(k, [[0, 0], [.024, 0], [.02, .03], [.014, .1]], { m: 'frame', n: 10 })) }) })
  k.at(.62, .88, -.78, () => { k.rod(.022, .16, { axis: 'y', m: 'metal', n: 10 }); k.at(0, .16, 0, () => handWheel(k, .12, 'metal', 4)); k.at(-.08, .03, 0, () => box(k, .16, .05, .1, { b: .008 })) })
  for (const q of [.5, .66]) { pipe(k, [[q, 1.02, -1.5], [q, 1.02, -2.05]], .02, 'main', 7); pipe(k, [[q, 1.35, -1.86], [q, 1.24, -2.0], [q, 1.02, -2.04]], .02, 'main', 7) } k.at(.58, 1.03, -1.8, () => box(k, .18, .02, .36, { b: 0 })); k.at(.58, 1.27, -1.97, () => box(k, .2, .05, .06, { b: .008 })); k.mirror(() => { k.at(.36, .83, -1.86, () => box(k, .3, .025, .3, { b: .004 })); beam(k, [.36, .87, -1.5], [.36, .81, -1.98], .05, .05) })
}
/** The cradle with its two yokes, the recuperator on top of it and the toothed arcs below; y and z with the gun level. */
function cradle210(k) {
  const R = 2.02, arch = (r, n = 8, a = 1.35) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, -a, i / n); return [Math.sin(t) * r, R + Math.cos(t) * r] }), frame = (e, side, bottom) => [...arch(.205 - e), [-.215 + e * .4, 1.925 - e], [-side + e, 1.9 - e], ...bottom.map(([x, y]) => [-x + Math.sign(x) * e, y + (y < 1.2 ? e : 0)]), ...[...bottom].reverse().map(([x, y]) => [x - Math.sign(x) * e, y + (y < 1.2 ? e : 0)]), [side - e, 1.9 - e], [.215 - e * .4, 1.925 - e]]
  // the front yoke: two plates, the box between them, the bolted cap over the recuperator
  const F = [[.31, 1.44], [.27, 1.3], [.19, 1.13]]; bar(k, frame(0, .31, F), .268, .3, { b: .006 }); bar(k, frame(0, .31, F), -.035, -.005, { b: 0 }); bar(k, frame(.035, .31, F), -.005, .268, { b: 0 })
  k.mirror(() => { k.at(.265, 1.905, .13, () => box(k, .1, .05, .27, { b: .008 })); for (const z of [.02, .1, .18, .24]) k.at(.285, 1.93, z, () => k.lathe([[.013, 0], [.013, .014], [0, .016]], { n: 6, m: 'metal' })); for (const y of [1.78, 1.62, 1.46]) studs(k, [.285, y, .301], [.285, y, .301], 1, [0, 0, 1], .012); studs(k, [.12, 1.165, .301], [.02, 1.165, .301], 2, [0, 0, 1], .012) })
  // the rear yoke: two ribs and a broad band that goes down to the trunnions
  const G = [[.31, 1.62], [.31, 1.5]], rear = e => frame(e, .31, G); bar(k, rear(0), -1.6, -1.575, { b: 0 }); bar(k, rear(0), -1.875, -1.85, { b: 0 }); bar(k, rear(.03), -1.85, -1.6, { b: 0 }); k.mirror(() => { k.at(.262, 1.9, -1.725, () => box(k, .1, .05, .25, { b: .006 })); for (const z of [-1.82, -1.755, -1.69, -1.63]) k.at(.282, 1.925, z, () => k.lathe([[.012, 0], [.012, .013], [0, .015]], { n: 6, m: 'metal' })); k.at(.26, T210[0], T210[1], () => k.rod(.095, .2, { axis: 'x', m: 'main', n: 18 })); k.at(.3, 1.6, -1.725, () => box(k, .03, .24, .2, { b: .006 })) })
  // the recuperator: a long cylinder, its slotted lid and its stepped spindle in front, the thin rod at its side
  k.at(0, R, 0, () => { lz(k, [[0, -2.12], [.127, -2.12], [.127, .3]], { n: 24 }); lz(k, [[.165, .298], [.165, .325], [.15, .335], [.085, .337], [.08, .36], [.052, .362], [.05, .42], [.036, .425], [.034, .48], [0, .482]], { n: 30, hi: [1, 4] }); k.one(() => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.at(Math.cos(a) * .135, Math.sin(a) * .135, .3375, () => box(k, .045, .01, .004, { m: 'ink', b: 0 }), [0, 0, a]) } }); k.at(0, .05, .47, () => k.rod(.016, .05, { axis: 'y', m: 'metal', n: 8 })) })
  k.at(-.165, 1.99, .3, () => lz(k, [[.032, 0], [.032, .05], [.022, .055], [.022, .09], [0, .092]], { n: 12, m: 'metal' })); k.at(-.2, 1.94, -1.6, () => k.rod(.017, 1.6, { axis: 'z', m: 'metal', n: 8 }))
  // the cradle: two thick slides at both sides, a riveted box between and below them, the brake with its three spindles
  k.mirror(() => { bar(k, [[.17, 1.525], [.2, 1.545], [.255, 1.53], [.285, 1.49], [.285, 1.435], [.24, 1.42], [.17, 1.42]], -1.6, .55, { b: .006 }); studs(k, [.203, 1.37, -.1], [.203, 1.37, -1.3], 14, [1, 0, 0], .012); studs(k, [.203, 1.3, -.06], [.203, 1.3, -1.26], 14, [1, 0, 0], .012); k.at(.215, 1.41, -.68, () => box(k, .03, .03, 1.25, { b: 0 })) })
  bar(k, [[.2, 1.44], [.2, 1.27], [.16, 1.225], [-.16, 1.225], [-.2, 1.27], [-.2, 1.44]], -1.95, -.03, { b: .006 }); bar(k, [[.17, 1.44], [.17, 1.28], [.12, 1.21], [-.12, 1.21], [-.17, 1.28], [-.17, 1.44]], .29, .36, { b: .008 })
  k.at(0, 1.35, 0, () => { lz(k, [[.135, .355], [.135, .395], [.125, .405], [0, .405]], { n: 24, hi: [1] }); k.at(0, .01, 0, () => lz(k, [[.066, .4], [.066, .6], [.058, .61], [0, .61]], { n: 20, hi: [1] })) }); k.mirror(() => k.at(.13, 1.27, 0, () => lz(k, [[.034, .35], [.034, .5], [.026, .505], [.026, .54], [0, .542]], { n: 14, m: 'metal' })))
  // behind: the trough that runs on below the breech
  bar(k, [[.19, 1.32], [.19, 1.1], [.17, 1.085], [-.17, 1.085], [-.19, 1.1], [-.19, 1.32]], -2.6, -1.95, { b: .005 }); bar(k, [[.205, 1.33], [.205, 1.07], [.13, .99], [-.13, .99], [-.205, 1.07], [-.205, 1.33]], -2.67, -2.6, { b: .006 }); k.mirror(() => { for (const y of [1.28, 1.14]) studs(k, [.192, y, -2.52], [.192, y, -2.02], 6, [1, 0, 0], .012); for (const y of [1.28, 1.1]) studs(k, [.206, y, -2.635], [.206, y, -2.635], 1, [1, 0, 0], .012) }); k.at(0, 1.325, -2.3, () => box(k, .32, .012, .6, { b: 0, m: 'panel' }))
  // the toothed arcs of the elevation, with spokes
  k.mirror(() => { const c = (r, a) => [T210[1] + Math.sin(a) * r, T210[0] - Math.cos(a) * r], O = [], n = 26; for (let i = 0; i < n; i++) { const a = lerp(-.52, .5, i / (n - 1)); O.push(c(.735, a - .012), c(.735, a + .008), c(.705, a + .014)) } for (let i = 0; i <= 10; i++) O.push(c(.64, lerp(.5, -.52, i / 10))); flank(k, .215, O, .06, { b: 0 }); for (const a of [-.48, -.24, .0, .24, .46]) { const [z0, y0] = c(.42, a), [z1, y1] = c(.66, a); beam(k, [.215, y0, z0], [.215, y1, z1], .04, .04, { b: 0 }) } })
}
/** The tube, the breech ring with the hood that grips the recuperator, and the screw with its door: all that runs back at a shot. */
function tube210(k) {
  k.at(0, B210, 0, () => {
    gunTube(k, [[-2.15, .255], [-2.14, .262], [-1.97, .262], [-1.8, .225], [-1.62, .202], [-1.11, .2], [-1.1, .208], [-.745, .208], [-.735, .2], [.41, .2], [.425, .197], [.435, .184], [2.5, .158], [2.51, .17], [2.63, .17], [2.65, .163]], { bore: .105, n: 26 })
    // the hood
    const S = [[-2.34, .475, .2], [-2.165, .48, .2], [-2.15, .41, .2], [-2.11, .34, .2], [-2.05, .29, .195], [-1.975, .255, .19]], G = S.map(([z, h, w]) => Array.from({ length: 15 }, (_, i) => { const a = lerp(-PI / 2, PI / 2, i / 14), c = Math.cos(a), s = Math.sin(a); return [Math.sign(s) * Math.abs(s) ** .7 * w, c ** .8 * h, z] })); skin(k, G, [0, 1, 0]); bar(k, [...G[0].map(([x, y]) => [x, y]).reverse()], -2.35, -2.335, { b: 0 }); k.at(0, .33, -2.35, () => lz(k, [[0, -.03], [.06, -.03], [.07, 0]], { n: 16 }))
    // the plate behind the ring, the door on its hinge at the right, the cone of the lock, the lever
    k.at(0, -.03, -2.24, () => box(k, .47, .42, .2, { b: .014 })); k.at(.0, -.03, -2.39, () => { k.loft([{ y: -.18, p: [[-.19, -.05], [.19, -.05], [.19, .06], [-.19, .06]] }, { y: .18, p: [[-.19, -.05], [.19, -.05], [.19, .06], [-.19, .06]] }], { m: 'metal' }); lz(k, [[0, -.17], [.03, -.165], [.035, -.13], [.09, -.1], [.125, -.05]], { n: 18, m: 'metal', hi: [3] }); for (const y of [-.11, .11]) k.at(-.21, y - .05, .02, () => k.rod(.035, .1, { axis: 'y', m: 'metal', n: 12 })); k.at(-.21, -.18, .02, () => k.rod(.018, .36, { axis: 'y', m: 'frame', n: 8 })); beam(k, [.05, -.06, -.11], [.24, -.16, -.11], .03, .045, { m: 'main' }); k.at(.25, -.2, -.11, () => k.rod(.018, .11, { axis: 'y', m: 'trim', n: 8 })) })
    k.at(0, .2, -2.33, () => box(k, .5, .03, .22, { b: .006 })); k.at(0, -.26, -2.1, () => box(k, .34, .08, .5, { b: .01 }))
  })
}

// Obice da 210/22 mod. 35 ready to fire, as the German army took it over in Italy in 1943-44 (21 cm Haubitze 520(i)): a plain thick tube with one long cylinder above it, held by two tall yokes; cheeks with a six-spoke wheel; four cast wheels in two rocking pairs with a mudguard each, the weight on a plate below; two riveted trails whose ends are nailed down with seven long irons each.
models['it-howitzer-210-22'] = {
  family: 'it-howitzer-210-22', real: true, paint: { ...VERDE, main: '#787d62' },
  build(rig) {
    const up = .6, [ty, tz] = T210, end = 2.65 - tz, dy = B210 - ty
    roll(rig, W210.map(([z, r]) => [1.0, z, r, .25]), (k, r, w) => castWheel(k, r, w, { n: 8, rim: .765, tread: 'arrow', fine: false }), { steer: 99 })
    rig.add('body', null, k => real(k, () => { lower210(k); k.mirror(() => { bogie210(k); trail210(k) }) }))
    const tur = rig.node(null, [0, 0, Z210 * M]), here = (k, fn) => real(k, () => k.at(0, 0, -Z210, fn)); rig.add('turret', tur, k => here(k, () => upper210(k)))
    const g = rig.add('main', tur, k => here(k, () => k.at(0, ty, tz, () => k.at(0, -ty, -tz, () => { cradle210(k); k.moving('recoil', [0, 0, 0], () => tube210(k)) }), [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (ty + end * Math.sin(up) + dy * Math.cos(up)) * M, (tz - Z210 + end * Math.cos(up) - dy * Math.sin(up)) * M]] }; return { tur }
  },
}
