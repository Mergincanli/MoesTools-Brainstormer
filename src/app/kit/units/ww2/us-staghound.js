// The Staghound: the big American armoured car on four wheels that the British and their allies took to war.
import { rect } from '../../shape.js'
import { lerp, unit } from '../../forms.js'
import { aerial, begin, handle, lid, oblong, periscope, shell, slice, tool, wrapMark } from './armour.js'
import { mastBase } from './us-sherman.js'
import { M, axle, bent, box, browning30, headlamp, kit, leafSpring, painted, panel, pipe, put, real, rivets, roll, seam, stencil, tire } from './rolling.js'
import { US } from './us-greyhound.js'

export const models = {}
const PI = Math.PI, flip = ([x, y, z]) => [-x, y, z], ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ the hull: everything in metres. Corners of the left side, from side, front and top views
export const STAG = { front: [.93, 1.715, .9], rear: [.93, 1.715, -1.155], hoodTop: [.8, 1.735, 1.6], hoodLow: [.72, 1.45, 1.76], nose: [.8, .8, 2.46], chin: [.55, .59, 2.28], tailTop: [.7, 1.57, -2.24], tail: [.72, .97, -2.55], tailLow: [.65, .51, -2.14], y: .61, axles: [1.655, -1.495] }
/** Its glacis at x and height y. */
const glacis = (x, y) => [x, y, lerp(STAG.nose[2], STAG.hoodLow[2], (y - .8) / .65)], GN = [0, .733, .68]
/** The hull with its arched fenders, driver's hood, doors, engine deck and tail: for the Staghound I to III and the AA car. It gives the ids of its plates for marks. army: 'uk' and its allies get a census number. */
export function staghoundHull(k, { army = 'us', number = army === 'us' ? 'USA 6010437' : '116820' } = {}) {
  const S = STAG, o = { inner: null }, ids = {}, K = [.79, 1.1, 1.13], J = [.788, 1.1, -1.5], a = [.65, .51, .98], b = [.65, .51, -1.3]
  ids.glacis = panel(k, [S.hoodLow, S.nose, flip(S.nose), flip(S.hoodLow)], { out: [0, 1, 1], ...o, hi: [1] }).id; panel(k, [S.nose, S.chin, flip(S.chin), flip(S.nose)], { out: [0, 0, 1], ...o })
  panel(k, [S.hoodLow, S.hoodTop, flip(S.hoodTop), flip(S.hoodLow)], { out: [0, .3, 1], ...o, hi: [1] }); panel(k, [S.hoodTop, S.front, flip(S.front), flip(S.hoodTop)], { out: [0, 1, 0], ...o }); panel(k, [S.front, S.rear, flip(S.rear), flip(S.front)], { out: [0, 1, 0], ...o })
  const deck = panel(k, [S.rear, S.tailTop, flip(S.tailTop), flip(S.rear)], { out: [0, 1, 0], ...o }), back = panel(k, [S.tailTop, S.tail, flip(S.tail), flip(S.tailTop)], { out: [0, 0, -1], ...o, hi: [3] }); ids.back = back.id; panel(k, [S.tail, S.tailLow, flip(S.tailLow), flip(S.tail)], { out: [0, -1, -1], ...o }); k.at(0, .52, .05, () => box(k, 1.28, .04, 4.4, { m: 'frame', b: 0 }))
  k.mirror(s => {
    panel(k, [S.front, S.hoodTop, S.hoodLow, K], { out: [1, 0, .3], ...o, hi: [0] }); panel(k, [S.hoodLow, S.nose, S.chin, [.65, .51, 1.9], a, K], { out: [1, 0, 0], ...o }); panel(k, [S.front, K, a], { out: [1, 0, 0], ...o })
    const wall = panel(k, [S.front, a, b, J, S.rear], { out: [1, -.2, 0], ...o, hi: [4] }), w = y => .65 + (y - .51) * .2324, n = wall.n; ids['wall' + s] = wall.id; panel(k, [S.rear, J, b, S.tailLow, S.tail, S.tailTop], { out: [1, 0, -.4], ...o, hi: [5] })
    // the fenders: arches of one sheet with a rolled edge; the front one runs down to the nose like a visor
    const F = [[2.6, .8], [2.34, 1.07], [2.1, 1.27], [1.88, 1.395], [1.66, 1.445], [1.44, 1.42], [1.24, 1.32], [1.08, 1.12], [.96, .88], [.92, .7]], B = [[-.8, .92], [-.92, 1.12], [-1.08, 1.27], [-1.28, 1.375], [-1.5, 1.41], [-1.72, 1.375], [-1.94, 1.255], [-2.1, 1.09], [-2.22, .9]]
    for (const L of [F, B]) { bent(k, L, .72, 1.33, .025, { soft: true }); if (L === F) ids['fender' + s] = k.piece; bent(k, L, 1.3, 1.345, .075, { soft: true }) }
    k.at(1.03, .815, 2.575, () => box(k, .62, .03, .05, { b: .006 }))
    // the door behind the wheel, its two hinges
    put(k, [w(1.21) + .004, 1.21, .625], n, () => { k.plate([[-.2, -.32], [.14, -.32], [.2, -.25], [.2, .25], [.14, .32], [-.13, .32], [-.2, .22]], .03, { b: .012 }); for (const z of [.17, -.12]) k.at(-.19, .03, z, () => { box(k, .12, .03, .075, { b: .006 }); k.at(-.05, 0, 0, () => k.rod(.02, .1, { n: 8, b: .003 })) }) }, [0, 1, 0])
    // the spare fuel drum on its saddle, two straps with springs; under it the long locker
    k.at(1.075, 1.262, .285, () => { k.lathe([[0, -.87], [.2, -.87], [.215, -.86], [.24, -.855], [.245, -.84], [.24, -.83], [.236, -.6], [.236, -.27], [.24, -.04], [.245, -.03], [.24, -.015], [.215, -.01], [.2, 0], [0, 0]], { axis: 'z', n: 24, hi: [4, 9] }); k.one(() => { for (const z of [-.3, -.65]) k.lathe([[.237, z - .055], [.25, z - .055], [.25, z + .055], [.237, z + .055]], { axis: 'z', n: 24 }) }); k.at(0, .24, -.45, () => k.lathe([[.045, 0], [.045, .04], [0, .045]], { n: 10 })); for (const z of [-.3, -.65]) { k.at(.08, -.2, z, () => box(k, .22, .15, .1, { b: .02 }), [0, 0, .5]); pipe(k, [[.24, -.03, z], [.26, -.14, z], [.2, -.27, z]], .012, 'metal', 5) } })
    k.at(.93, .735, -.18, () => { box(k, .5, .4, .87, { b: .014 }); k.at(0, .205, 0, () => box(k, .53, .02, .9, { b: .005 })); k.at(.252, -.02, 0, () => box(k, .012, .32, .78, { b: .004 })); k.one(() => { for (const z of [-.3, 0, .3]) k.at(.258, .14, z, () => box(k, .02, .05, .05, { b: .004 })) }) })
    // on the left the rods of the rammer along the roof edge; on both sides a lifting eye, a step, the lamp at the tail and the spare can behind it
    if (s > 0) k.at(.965, 1.655, -.02, () => { k.one(() => { for (const y of [-.022, .024]) k.at(0, y, 0, () => k.lathe([[0, -.62], [.017, -.62], [.017, .56], [0, .56]], { axis: 'z', m: 'trim', n: 7 })) }); for (const z of [-.5, .4]) k.at(-.012, 0, z, () => box(k, .06, .11, .05, { b: .006 })) }); pipe(k, [[.93, 1.62, .64], [1.0, 1.63, .64], [1.0, 1.6, .7], [.92, 1.6, .7]], .012)
    k.at(.815, 1.06, -2.4, () => { k.lathe([[0, -.1], [.075, -.1], [.08, -.08], [.08, .06], [.05, .1], [0, .11]], { axis: 'z', n: 14, hi: [1] }); k.at(0, 0, -.1, () => k.lathe([[0, -.012], [.06, -.004], [.06, .006]], { axis: 'z', m: 'panel', n: 14 })) })
    k.at(.67, .76, -2.385, () => { box(k, .07, .12, .1, { b: .012 }); pipe(k, [[-.05, 0, -.04], [-.055, -.06, -.12], [0, -.08, -.15], [.055, -.06, -.12], [.05, 0, -.04]], .018, 'metal', 5) })
    // lamps on the glacis in their loops, the towing eyes with shackles
    const L = glacis(.6, 1.04), loop = [[.03, -.04], [.055, .05], [.105, .13], [.122, .22], [.1, .31], [.05, .36]]; k.at(L[0], L[1] + .06, L[2] + .1, () => { headlamp(k, .083, { foot: 0 }); k.at(0, -.13, -.03, () => box(k, .07, .12, .06, { b: .01 })) })
    k.at(L[0], L[1] - .16, L[2] + .11, () => { k.at(0, 0, 0, () => bent(k, [...loop, [0, .372], ...loop.map(([z, y]) => [-z, y]).reverse()], -.035, .035, .008), [0, PI / 2, 0]); k.at(0, -.03, -.01, () => box(k, .13, .035, .05, { b: .006 })) })
    k.at(.745, .79, 2.465, () => { box(k, .08, .13, .1, { b: .014 }); pipe(k, [[-.05, 0, .03], [-.056, -.05, .1], [0, -.085, .13], [.056, -.05, .1], [.05, 0, .03]], .02, 'metal', 5) })
    // the driver's flap: a plate with a smaller flap over its window
    const hn = [0, .49, .872]; put(k, [.385, 1.595, 1.68], hn, () => { k.plate([[-.23, -.135], [.23, -.135], [.25, .1], [.23, .13], [-.23, .13], [-.25, .1]], .035, { b: .01 }); k.at(0, .035, -.02, () => { k.plate(rect(.26, .15, .02), .025, { b: .007 }); k.at(0, .026, .02, () => box(k, .2, .01, .03, { m: 'ink', b: 0 })) }); k.one(() => { for (const x of [-.16, .16]) k.at(x - .07, .03, .145, () => k.rod(.022, .14, { axis: 'x', n: 8, b: .003 })) }) })
    // periscopes on a flat plate: two for the driver, the outer one turned outwards, one for the gunner beside
    k.at(.4, 1.735, 1.4, () => k.plate(s > 0 ? [[-.27, .17], [.27, .17], [.33, .06], [.3, -.14], [.02, -.17], [-.27, -.04]] : [[-.2, .17], [.24, .17], [.28, .04], [.2, -.15], [.02, -.15], [-.2, .02]], .014, { b: .004 }))
    for (const [x, a] of s > 0 ? [[.25, 0], [.55, .5]] : [[.45, 0]]) k.at(x, 1.748, 1.42, () => { k.lathe([[.125, 0], [.125, .015], [.11, .02], [0, .02]], { n: 18, hi: [1] }); k.at(0, 0, 0, () => kit(k, [0, .015, 0], [0, 1, 0], () => periscope(k, { turning: false, s: 1.05 })), [0, a, 0]) })
    })
  // the bow gun in its cast blister on the right
  { const g = glacis(-.45, 1.26); k.at(...g, () => { k.lathe([[.225, -.3], [.215, -.1], [.195, -.02], [.165, .035], [.12, .06]], { axis: 'z', n: 22, soft: true }); k.lathe([[.105, .03], [.11, .08], [.095, .135], [.055, .165], [.045, .165]], { axis: 'z', n: 16, soft: true }); k.lathe([[.034, .14], [.034, .26], [.026, .27], [.02, .275], [.02, .33], [0, .33]], { axis: 'z', m: 'frame', n: 10 }) }) }
  // the towing cable: from one shackle up and round the glacis to the other, and back under its lower edge
  const G = ([x, y]) => { const p = glacis(x, y); return [p[0], p[1] + .02, p[2] + .02] }
  pipe(k, [[.745, .74, 2.55], [.76, .84, 2.48], ...[[.755, .98], [.735, 1.12], [.66, 1.27], [.5, 1.375], [.2, 1.425], [-.2, 1.435], [-.52, 1.41], [-.68, 1.31], [-.745, 1.14], [-.755, .98]].map(G), [-.76, .84, 2.48], [-.745, .74, 2.55]], .02, 'frame', 5)
  pipe(k, [...[[.75, 1.0], [.71, .9], [.6, .835]].map(G), [.46, .79, 2.49], [.3, .755, 2.49], [0, .74, 2.49], [-.3, .755, 2.49], [-.46, .79, 2.49], ...[[-.6, .835], [-.71, .9], [-.75, 1.0]].map(G)], .02, 'frame', 5)
  for (const p of [[.56, 1.345], [-.7, 1.29]]) put(k, G(p), GN, () => box(k, .1, .04, .06, { b: .006 }), p[0] > 0 ? [1, 1, 0] : [-1, 1, 0])
  put(k, glacis(.02, .93), GN, () => stencil(k, number, .088, { on: ids.glacis })); if (army !== 'us') { put(k, [1.02, 1.15, 2.27], [0, .7, .72], () => stencil(k, '44', .14, { on: ids.fender1 })) }
  // the box with the air intake behind the turret, the bolted lids over the two engines, their handles
  k.at(0, 1.72, -.86, () => { k.loft([{ y: 0, p: rect(1.6, .43, .03) }, { y: .15, p: rect(1.6, .43, .03) }, { y: .18, p: rect(1.54, .38, .03), hi: true }], {}); k.at(0, .08, .217, () => box(k, 1.4, .1, .006, { m: 'ink', b: 0 })) })
  const D = (x, z) => [x, 1.715 - (-1.155 - z) * .1336 + .002, z], dn = deck.n; seam(k, D(0, -1.2), D(0, -2.2), dn, .014); for (const z of [-1.22, -1.68, -2.16]) seam(k, D(.84 - (-1.155 - z) * .2, z), D(-.84 + (-1.155 - z) * .2, z), dn, z === -1.68 ? .008 : .012); rivets(k, D(.8, -1.27), D(-.8, -1.27), 11, dn, .014); rivets(k, D(.62, -2.1), D(-.62, -2.1), 9, dn, .014)
  k.mirror(() => { for (const [x, z] of [[.18, -1.4], [.52, -1.4], [.36, -2.06]]) kit(k, D(x, z), dn, () => handle(k, .34, .11)); put(k, D(.36, -1.6), dn, () => lid(k, rect(.14, .17, .02), .035, { b: .008 })); put(k, D(.5, -1.85), dn, () => lid(k, rect(.17, .13, .02), .035, { b: .008 })) })
  // two silencers lean on the back
  for (const x of [.34, -.58]) { const n = back.n, at = t => [x, lerp(1.5, .98, t) + n[1] * .17, lerp(-2.27, -2.55, t) + n[2] * .17]; put(k, at(.55), n, () => { k.at(0, 0, 0, () => { k.lathe([[0, -.29], [.1, -.29], [.115, -.27], [.115, .27], [.1, .29], [0, .29]], { axis: 'z', m: 'frame', n: 16, hi: [1, 3] }); k.one(() => { for (const z of [-.18, .18]) k.lathe([[.116, z - .02], [.124, z - .02], [.124, z + .02], [.116, z + .02]], { axis: 'z', n: 16 }) }); k.lathe([[0, -.292], [.05, -.292]].reverse(), { axis: 'z', m: 'ink', n: 10 }) }) }); pipe(k, [[x, 1.56, -2.18], [x, 1.62, -2.26], [x, 1.59, -2.36], at(.02)], .05, 'frame', 8) }
  put(k, [-.1, 1.47, -2.295], back.n, () => lid(k, rect(.15, .18, .02), .04, { b: .01 }))
  // tools along the tail: on the left the shovel and the folded tripod, on the right the axe and the pick
  k.mirror(s => { const n = [.92, 0, -.4], d = [-.36, -.3, -.88], T = (z, y) => [lerp(.93, .705, (-1.155 - z) / 1.09) + .012, y, z]; kit(k, T(-1.78, 1.32), n, () => tool(k, s > 0 ? 'shovel' : 'pick', .72), s > 0 ? d : [.36, .3, .88]); if (s < 0) kit(k, T(-1.72, 1.47), n, () => tool(k, 'axe', .74), d); else k.one(() => { for (const q of [-.03, .02, .06]) pipe(k, [T(-1.5, 1.52 + q * .4), T(-1.98, 1.36 + q)].map(p => [p[0] + .03, p[1], p[2]]), .015, 'frame', 5); const p = T(-1.5, 1.52); k.at(p[0] + .03, p[1], p[2], () => box(k, .06, .09, .07, { m: 'frame', b: .01 })) }) })
  return ids
}
/** Its wheel: a tall tyre, a flat ring with many bolts, a smooth disc and a big hub with a lid. */
export function stagWheel(k, r, w) {
  const h = w / 2, q = r * .52, lx = (p, o) => k.lathe(p, { axis: 'x', n: 24, ...o }), nuts = (n, R, x, d, m) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx([[d, 0], [0, d]], { n: 5, m }))))
  tire(k, r, w, { tread: 'bar', rim: .5, n: 24 }); lx([[0, -h * .5], [q * .5, -h * .5], [q, -h * .7]], { m: 'frame', n: 18 })
  lx([[q, h * .5], [q * 1.02, h * .72], [q * .97, h * .78], [q * .8, h * .74], [q * .76, h * .5], [q * .5, h * .42], [q * .46, h * .54], [q * .34, h * .56], [q * .32, h * .84], [q * .28, h * .9], [0, h * .92]], { hi: [1] }); nuts(16, q * .88, h * .75, r * .022, 'main'); nuts(8, q * .62, h * .46, r * .026, 'metal'); nuts(8, q * .4, h * .55, r * .018, 'metal')
}

// ================================================================ the turret, around the middle of its ring, y = 0 on the hull roof
const plan = ([y, f, fw, W, rw, r]) => slice([...Array.from({ length: 7 }, (_, i) => { const t = i / 6 * PI / 2; return i ? [fw + (W - fw) * Math.sin(t), .04 + (f - .04) * Math.cos(t)] : [fw * .7, f + .015] }), [lerp(W, rw, .42) + .012, lerp(.04, r + .16, .45)], [rw, r + .16], [rw - .035, r + .055], [rw - .15, r]], y)
const CAST = [[0, .76, .3, .77, .44, -.7], [.12, .8, .34, .84, .52, -.76], [.155, .8, .34, .845, .6, -.96], [.24, .79, .34, .84, .635, -1.01], [.37, .73, .34, .8, .62, -.975], [.49, .52, .33, .74, .585, -.94], [.585, .35, .31, .655, .53, -.9], [.635, .22, .24, .55, .44, -.83]]
/** How far the wall stands to the side at height y and z: for marks and flaps. */
const sideAt = (y, z) => { const i = Math.max(0, Math.min(CAST.length - 2, CAST.findIndex((r, j) => j + 1 < CAST.length && CAST[j + 1][0] >= y))), t = (y - CAST[i][0]) / (CAST[i + 1][0] - CAST[i][0]), c = CAST[i].map((v, j) => lerp(v, CAST[i + 1][j], t)), P = plan(c).filter(p => p[0] > 0); for (let j = 0; j + 1 < P.length; j++) if ((P[j][2] - z) * (P[j + 1][2] - z) <= 0) return lerp(P[j][0], P[j + 1][0], (z - P[j][2]) / (P[j + 1][2] - P[j][2] || 1)); return 0 }
/** How far the front stands out at x and y. */
const frontAt = (x, y) => { const i = Math.max(0, Math.min(CAST.length - 2, CAST.findIndex((r, j) => j + 1 < CAST.length && CAST[j + 1][0] >= y))), t = (y - CAST[i][0]) / (CAST[i + 1][0] - CAST[i][0]), P = plan(CAST[i].map((v, j) => lerp(v, CAST[i + 1][j], t))).filter(p => p[0] > 0), q = Math.abs(x); if (q <= P[0][0]) return P[0][2]; for (let j = 0; j + 1 < P.length; j++) if (q <= P[j + 1][0]) return lerp(P[j][2], P[j + 1][2], (q - P[j][0]) / (P[j + 1][0] - P[j][0])); return 0 }
export function stagTurret(k, { army = 'us' } = {}) {
  k.lathe([[.79, -.01], [.79, .012], [.7, .012]], { n: 32 }); shell(k, CAST.map(plan), { soft: true })
  // the bolted front plate around the gun, with its rim; the sight slot on the left
  const at = (u, v, q, h) => { const x = .03 + Math.sign(u) * Math.abs(u) ** .55 * .4 * q, y = .3 + Math.sign(v) * Math.abs(v) ** .55 * .225 * q, z = frontAt(x, y), n = unit([z - frontAt(x + .01, y), z - frontAt(x, y + .01), .01]); return [[x + n[0] * h, y + n[1] * h, z + n[2] * h], n] }
  k.one(() => { begin(k); const N = 28, row = (q, h) => Array.from({ length: N }, (_, i) => at(Math.cos(i / N * PI * 2), Math.sin(i / N * PI * 2), q, h)), R = [row(1, -.01), row(.985, .02), row(.6, .02), row(.2, .02)]; for (let r = 0; r < 3; r++) for (let i = 0; i < N; i++) { const a = R[r][i], b = R[r][(i + 1) % N], c = R[r + 1][(i + 1) % N], d = R[r + 1][i]; k.quad(a[0], b[0], c[0], d[0], [a[1], b[1], c[1], d[1]]) } })
  k.one(() => { for (let i = 0; i < 20; i++) { const [p, n] = at(Math.cos((i + .5) / 20 * PI * 2), Math.sin((i + .5) / 20 * PI * 2), .9, .02); put(k, p, n, () => k.lathe([[.016, 0], [0, .014]], { n: 5 })) } })
  k.at(.275, .42, .685, () => { box(k, .17, .1, .14, { b: .02 }); k.at(0, .01, .072, () => box(k, .12, .03, .006, { m: 'ink', b: 0 })) }, [-.6, .12, 0])
  k.mirror(s => {
    // the pistol port with its lid
    const y = .37, z = .2, n = [.93, .35, .12]; put(k, [sideAt(y, z) + .004, y, z], n, () => { k.plate(oblong(.3, .29, .05), .035, { b: .012 }); k.at(0, .035, 0, () => k.plate(oblong(.22, .2, .035), .012, { b: .005 })); k.at(-.08, .02, .155, () => k.rod(.02, .16, { axis: 'x', n: 7, b: .003 })) })
    // the horns to lift it by, in front and behind
    for (const [y, z, n] of [[.24, .52, [.75, .2, .5]], [.3, -.8, [.9, .2, -.3]]]) put(k, [sideAt(y, z) - .015, y, z], n, () => k.loft([{ y: 0, p: rect(.06, .05, .012) }, { y: .07, p: rect(.05, .035, .01) }, { y: .095, p: rect(.05, .055, .012) }], { hi: [] }))
    // hatch and periscope
    k.at(.27, .637, -.2, () => { k.plate(oblong(.42, .46, .06), .02, { b: .006 }); k.at(0, .02, 0, () => k.plate(oblong(.37, .41, .05), .035, { b: .012 })); k.one(() => { for (const q of [-.12, .12]) k.at(.2, .04, q, () => box(k, .12, .03, .05, { b: .006 })) }); kit(k, [-.06, .055, .1], [0, 1, 0], () => handle(k)) }); k.at(.27, .62, .16, () => { k.lathe([[.125, 0], [.125, .025], [.11, .035], [0, .035]], { n: 18, hi: [1] }); kit(k, [0, .03, 0], [0, 1, 0], () => periscope(k, { turning: false, s: 1.05 })) }, [.1, 0, 0])
  })
  k.at(.3, .6, -.76, () => { k.lathe([[.15, 0], [.14, .06], [.12, .075], [.05, .078], [0, .07]], { n: 18, hi: [1] }); kit(k, [0, .07, 0], [0, 1, 0], () => aerial(k, .85)) })
  // the raised seat of the second aerial at the right front of the roof
  k.at(-.36, .5, .32, () => { k.lathe([[.15, -.1], [.12, .02], [.095, .09], [.085, .1], [0, .1]], { n: 18, soft: true }); kit(k, [0, .1, 0], [0, 1, 0], () => mastBase(k), undefined, .8) })
  for (const s of [1, -1]) k.at(0, 0, 0, () => wrapMark(k, army, .165 * M, (u, v) => { const y = .36 + v / M, z = -.42 + s * u / M * s; return [s * sideAt(y, z) * M, y * M, z * M] }), [0, 0, 0], 1 / M)
}
/** The 37 mm gun of the Staghound behind its square shield (from 1943 on), around the trunnions. */
export function stagGun(k) {
  k.at(0, 0, 0, () => k.loft([{ y: .0, p: oblong(.4, .4, .05) }, { y: .19, p: oblong(.37, .37, .05) }, { y: .3, p: oblong(.2, .23, .04) }, { y: .31, p: oblong(.18, .21, .04), hi: true }], {}), [PI / 2, 0, 0])
  k.lathe([[.075, .28], [.072, .46], [.062, .48], [.054, .49], [.043, 1.03], [.05, 1.04], [.05, 1.08], [.026, 1.08]], { axis: 'z', n: 16, hi: [1, 4] }); k.lathe([[.026, 1.08], [.024, .9], [0, .9]], { axis: 'z', m: 'ink', n: 10 }); k.at(-.12, -.02, .24, () => { k.lathe([[.04, 0], [.036, .05], [.025, .055]], { axis: 'z', n: 10 }); k.lathe([[.024, 0], [.024, .16], [0, .16]], { axis: 'z', m: 'frame', n: 8 }) })
  return { mouth: [[0, 0, 1.1]] }
}
export function stagWheels(rig) {
  const Z = STAG.axles; roll(rig, Z.map(z => [1.13, z, STAG.y, .34]), stagWheel, { steer: 1 })
  rig.add('drive', null, k => real(k, () => { for (const z of Z) { k.at(0, .6, z, () => axle(k, .98, { off: .12, r: .06 })); for (const s of [1, -1]) k.at(s * .8, .72, z, () => leafSpring(k, 1.05, { arch: .07, n: 3, w: .07 })) } }))
}

// T17E1 Staghound: twice the bulk of a Greyhound. A deep welded hull between four very tall wheels under arched fenders, fuel drums on both sides, a cast tank turret with an overhang behind and a 37 mm gun that looks tiny, a ball gun in the bow.
models['us-staghound-t17e1'] = {
  family: 'us-staghound', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' } },
  build(rig, u) {
    const army = u.army ?? 'us', at = v => v.map(x => x * M); stagWheels(rig)
    rig.add('body', null, k => real(k, () => {
      const ids = staghoundHull(k, { army }); for (const s of [1, -1]) kit(k, [s * .884, 1.5, -1.02], [s * .974, -.226, 0], () => painted(k, ids['wall' + s], () => wrapMark(k, army, .17 * M)))
    }))
    const tur = rig.node(null, at([0, 1.72, .1])), g = rig.node(tur, at([-.04, .275, .66]))
    rig.add('turret', tur, k => real(k, () => stagTurret(k, { army }))); rig.main = rig.add('main', g, k => { let r; real(k, () => { r = stagGun(k) }); return { mouth: r.mouth.map(at) } })
    rig.add('secondary', rig.node(tur, at([0, .635, -.62])), k => real(k, () => { k.lathe([[.06, 0], [.06, .02], [.03, .04], [.026, .26], [0, .26]], { n: 10 }); k.at(0, .31, 0, () => { for (const s of [1, -1]) k.at(s * .045, -.03, 0, () => box(k, .012, .1, .12, { m: 'frame', b: 0 })); browning30(k) }) }))
    return { tur }
  },
}
