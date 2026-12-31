// The British 17-pounder, ready to fire: trails open, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { inset } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { prism } from './armour.js'
import { M, beam, box, brick, gunTube, handWheel, panel, pipe, put, real, rivets, roll, wheelLooks } from './rolling.js'

export const models = {}
const PI = Math.PI
/** British olive drab of 1944, light enough to read when small. */
export const DRAB = { main: '#6a6e48', frame: '#45473a', trim: '#a08a5c', panel: '#4b5038', metal: '#8b8779', rubber: '#373634', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// ================================================================ helpers for British guns, in metres
/** Starts a shape of loose faces. */
export const begin = (k, m = 'main') => k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false })
/** One face that looks along n, whatever way its corners run. N: a normal for each corner. */
export const face = (k, a, b, c, d, n, N) => { if (dot(cross(sub(c, a), sub(d, b)), n) < 0) { [a, b, c, d] = [d, c, b, a]; if (N) N = [...N].reverse() } k.quad(a, b, c, d, N ?? n) }
/** A plate or girder from its side view [[z, y, half width]...], w wide, around x: trails, brackets, cheeks. b: its worn edge. */
export const flank = (k, x, side, w, { m = 'main', b = .008 } = {}) => k.at(x, 0, 0, () => prism(k, side, { m, w, b }))
/** A block along Z from its outline seen from the front [[x, y]...], from z0 to z1, with worn ends: breeches, casings, cradles. to: another size at z1 (a factor). */
export function bar(k, outline, z0, z1, { m = 'main', b = .008, to = 1 } = {}) {
  const p = outline.map(([x, y]) => [x, -y]), q = p.map(([x, y]) => [x * to, y * to]), l = z1 - z0
  k.at(0, 0, z0, () => k.loft(b ? [{ y: 0, p: inset(p, b) }, { y: b, p: inset(p, 0), hi: 1 }, { y: l - b, p: inset(q, 0) }, { y: l, p: inset(q, b), hi: 1 }] : [{ y: 0, p }, { y: l, p: q }], { m }), [PI / 2, 0, 0])
}
/** Points on an arc for such an outline: around [x, y], from angle a to b (0 = up, PI / 2 = +X). */
export const round = ([x, y], r, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [x + Math.sin(t) * r, y + Math.cos(t) * r] })
/**
 * A turned shape along +Z with round holes in both its sides that you can look into: the muzzle brakes of the 17-pounder and the late 6-pounder. prof: [[radius, z]...], holes: [[z, radius]...], inner: the radius of the bore behind them.
 */
export function pierced(k, prof, holes, inner, { m = 'main', n = 24 } = {}) {
  const R = z => { for (let i = 0; i + 1 < prof.length; i++) if (z <= prof[i + 1][1]) { const [a, b] = [prof[i], prof[i + 1]]; return lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1] || 1)) } return prof[prof.length - 1][0] }
  const e = .004, on = (z, a, r = R(z)) => [Math.sin(a) * r, Math.cos(a) * r, z], nrm = (z, a) => { const d = (R(z + e) - R(z - e)) / (2 * e); return unit([Math.sin(a), Math.cos(a), -d]) }
  const quad = (p, q, r, s) => { const P = [p, q, r, s].map(v => on(...v)), N = [p, q, r, s].map(v => nrm(...v)); face(k, ...P, mean(N), N) }
  const z0 = prof[0][1], z1 = prof[prof.length - 1][1], cuts = [z0]; for (const [z, r] of holes) cuts.push(z - r * 1.18, z + r * 1.18); cuts.push(z1)
  k.one(() => {
    begin(k, m)
    for (let i = 0; i + 1 < cuts.length; i++) {
      const a = Math.max(z0, cuts[i]), b = Math.min(z1, cuts[i + 1]), hole = i % 2 ? holes[(i - 1) / 2] : null; if (b - a < 1e-4) continue
      const S = hole ? 5 : Math.max(2, Math.round((b - a) / .02)), wide = hole ? Math.min(1.25, hole[1] * 1.18 / R(hole[0])) : 0
      for (const s of [0, PI]) { const from = s + (hole ? wide - PI / 2 : -PI / 2), to = s + (hole ? PI / 2 - wide : PI / 2), T = n / 2; for (let j = 0; j < T; j++) for (let q = 0; q < S; q++) { const A = lerp(from, to, j / T), B = lerp(from, to, (j + 1) / T), y = lerp(a, b, q / S), z = lerp(a, b, (q + 1) / S); quad([y, A], [y, B], [z, B], [z, A]) } }
      if (!hole) continue
      const N = 20, [zc, r] = hole, h = r * 1.18, rim = j => { const t = j / N * 4, f = t % 1 * 2 - 1, k4 = Math.floor(t) % 4; return [[f, -1], [1, f], [-f, 1], [-1, -f]][k4] }
      for (const s of [PI / 2, -PI / 2]) for (let j = 0; j < N; j++) {
        const P = [j, j + 1].map(q => { const v = rim(q), l = Math.hypot(...v); return t => [zc + lerp(v[0] / l * r, v[0] * h, t), s + lerp(v[1] / l * r / R(zc), v[1] * wide, t)] })
        for (let q = 0; q < 3; q++) quad(P[0](q / 3), P[1](q / 3), P[1]((q + 1) / 3), P[0]((q + 1) / 3))
        const w = [P[0](0), P[1](0)], O = w.map(v => on(...v)), I = w.map(v => on(v[0], v[1], inner)), c = [Math.sin(s) * R(zc), 0, zc]; face(k, O[0], O[1], I[1], I[0], sub(c, mean(O)).map((x, i) => (i ? x : 0)))
      }
    }
  })
  k.lathe([[inner, z0], [inner, z1]], { axis: 'z', m: 'ink', n: 14 })
}
/** The end of a barrel at z: the hole of radius r in its face of radius R. */
export const bore = (k, z, R, r, m = 'main') => { k.lathe([[R, z], [r, z]], { axis: 'z', m, n: 20 }); k.lathe([[r, z + .001], [r * .9, z - .12], [0, z - .12]], { axis: 'z', m: 'ink', n: 14 }) }
/** A flat strap or stay from a to b, w wide and th thin, its flat side along n. */
export const strap = (k, a, b, w = .04, th = .012, n = [0, 1, 0], m = 'main') => beam(k, a, b, w, th, { m, up: n, b: 0 })
/** A plate with a bay, a slot or a window cut in it: the outline as for panel(), and holes, each a list of corners. The holes are drawn as openings: a rim and what is dark behind. */
export const windowIn = (k, P, n) => { panel(k, P, { m: 'ink', out: n, th: .004 }); P.forEach((a, i) => beam(k, a, P[(i + 1) % P.length], .016, .016, { b: 0 })) }

/** The pear of the 17-pounder at the end of its barrel: a collar, then a bulb with two round holes in each side. It starts at z on a tube of radius r. Returns where it ends. */
export function pearBrake(k, z, r = .062) {
  const L = .35
  k.lathe([[r, z - .01], [r * 1.26, z], [r * 1.26, z + .035], [r * 1.16, z + .045]], { axis: 'z', m: 'main', n: 22, hi: [2] })
  pierced(k, [[r * 1.16, .045], [r * 1.16, .1], [r * 1.24, .135], [r * 1.44, .18], [r * 1.62, .225], [r * 1.66, .265], [r * 1.56, .305], [r * 1.36, .335], [r * 1.12, L]].map(([a, b]) => [a, z + b]), [[z + .15, .035], [z + .252, .041]], r * .74)
  bore(k, z + L, r * 1.12, r * .74); return z + L
}

/**
 * The 17-pounder itself, for every carriage it lay on: the tube with its collar, the square casing with its round back and the tall breech ring with its sliding block. The axis of the bore is y = 0, z = 0 the trunnions. muzzle: where the brake begins.
 * Returns where the muzzle is.
 */
export function gun17(k, { muzzle = 2.9 } = {}) {
  gunTube(k, [[-.1, .108], [1.15, .104], [1.2, .1], [1.2, .087], [2.2, .072], [muzzle, .062]], { bore: .038, n: 22 })
  // the collar that slides on the cradle
  k.lathe([[.1, 1.13], [.122, 1.135], [.122, 1.195], [.09, 1.2]], { axis: 'z', m: 'main', n: 22, hi: [1] }); k.at(0, -.13, 1.165, () => box(k, .09, .1, .06, { b: .01 })); k.at(0, .125, 1.165, () => box(k, .05, .03, .05, { b: .006 }))
  const end = pearBrake(k, muzzle)
  // the casing: its back is round, its sides are flat
  bar(k, [[-.165, -.02], [.165, -.02], [.165, .07], ...round([.1, .075], .065, PI / 2, .15, 4), ...round([-.1, .075], .065, -.15, -PI / 2, 4), [-.165, .07]], -.84, -.13, { b: .012 })
  for (const [x, z] of [[.06, -.32], [.06, -.62], [-.06, -.32], [-.06, -.62]]) k.at(x, .14, z, () => box(k, .03, .02, .05, { b: .004 }))
  // the breech ring: solid in front, behind it a cut from above where the round goes in
  bar(k, [[-.18, -.37], [.18, -.37], [.18, .1], [.145, .135], [-.145, .135], [-.18, .1]], -1.0, -.84, { b: .012 })
  bar(k, [[-.18, -.37], [.18, -.37], [.18, .1], [.145, .135], [.08, .135], [.08, .02], ...round([0, .02], .08, PI / 2, PI * 1.5, 8), [-.08, .135], [-.145, .135], [-.18, .1]], -1.25, -1.0, { b: .012 })
  k.at(0, .0, -1.0, () => { k.lathe([[.052, -.006], [.068, -.006], [.068, 0]].reverse(), { axis: 'z', m: 'metal', n: 18 }); k.lathe([[0, -.009], [.054, -.009]], { axis: 'z', m: 'ink', n: 16 }) })
  // the block that slides down, seen in the lower part of the ring, with the catch on it
  k.at(0, -.2, -1.252, () => { box(k, .2, .2, .016, { m: 'metal', b: .004 }); k.at(0, .05, -.014, () => box(k, .26, .035, .03, { b: .006 })); k.at(.06, -.04, -.014, () => box(k, .04, .1, .03, { b: .006 })) })
  // the tall cylinder of the closing spring, the lever above it and the rod across
  k.at(.235, -.35, -1.08, () => { k.lathe([[0, 0], [.044, 0], [.05, .01], [.05, .43], [.044, .445], [.03, .445], [.03, .42], [0, .42]], { m: 'main', n: 14, hi: [3] }); for (const y of [.09, .35]) k.at(-.045, y, 0, () => box(k, .1, .05, .06, { b: .008 })) })
  k.at(-.19, .165, -.93, () => k.rod(.016, .4, { axis: 'x', m: 'main', n: 8 })); pipe(k, [[.2, .165, -.93], [.24, .17, -1.0], [.245, .17, -1.14]], .014, 'metal'); pipe(k, [[-.19, .1, -1.12], [-.215, .16, -1.14], [-.215, .25, -1.15]], .016); k.at(-.215, .25, -1.15, () => k.lathe([[.018, 0], [.024, .02], [.024, .07], [0, .085]], { m: 'metal', n: 8 }))
  for (const s of [1, -1]) { k.at(s * .188, .02, -.8, () => box(k, .03, .2, .07, { b: .006 })) }
  return end
}
/** The cradle under it, which stays when the gun runs back: a trough with a flange on each side, the cast head with the ends of its two cylinders in front. */
export function cradle17(k, { front = 1.48, back = -.84 } = {}) {
  bar(k, [[-.17, -.05], [.17, -.05], [.17, -.24], [.12, -.31], [-.12, -.31], [-.17, -.24]], back, .02, { b: .01 })
  flank(k, 0, [[.0, -.12], [.0, -.31], [.55, -.33], [front - .16, -.29], [front - .16, -.15], [.55, -.12]], .21); for (const s of [1, -1]) k.at(s * .115, -.13, (front - .14) / 2, () => box(k, .05, .018, front - .16, { b: .004 }))
  bar(k, [[-.125, -.15], [.125, -.15], [.14, -.17], [.14, -.28], [.115, -.31], [-.115, -.31], [-.14, -.28], [-.14, -.17]], front - .19, front, { b: .014 })
  for (const [x, y, r] of [[.065, -.2, .034], [-.065, -.2, .034], [0, -.262, .03]]) k.at(x, y, front - .01, () => k.lathe([[r, 0], [r, .03], [r * .7, .045], [r * .7, .06], [0, .065]], { axis: 'z', m: 'main', n: 12, hi: [1] }))
  rivets(k, [.145, -.18, front - .16], [.145, -.28, front - .16], 3, [1, 0, 0], .012); rivets(k, [-.145, -.18, front - .16], [-.145, -.28, front - .16], 3, [-1, 0, 0], .012)
}

/** One leg of the box trail that opens, for the left side: a girder that runs level, then bends down to a broad spade. at: its hinge, open: how far it swings out (radians). */
export function boxTrail(k, at, open, { l = 3.42, bend = 1.38, eye = false } = {}) {
  k.at(...at, () => {
    const y0 = at[1], top = [[.0, .1], [bend, .115], [l - .42, .435 - y0], [l - .05, .4 - y0]], low = [[l - .05, .26 - y0], [l - .42, .265 - y0], [bend + .04, -.105], [.0, -.1]]
    flank(k, 0, [...top, ...low].map(([z, y], i) => [z, y, [.075, .075, .062, .062, .062, .062, .075, .075][i]]), .15, { b: .012 })
    // the flanges stand out above, stiffening plates on the side where it bends
    for (const s of [1, -1]) { beam(k, [s * .072, .108, .02], [s * .072, .122, bend], .022, .022, { b: 0 }); beam(k, [s * .07, .122, bend], [s * .06, .442 - y0, l - .42], .022, .022, { b: 0 }) }
    for (const z of [.1, .62, bend + .02]) k.at(.078, .01, z, () => box(k, .012, .2, .06, { b: .003 }))
    k.at(0, 0, 0, () => { k.lathe([[0, -.16], [.05, -.16], [.05, .16], [0, .16]], { m: 'main', n: 12, hi: [2] }); k.at(0, .16, 0, () => k.lathe([[.032, 0], [.032, .03], [0, .035]], { m: 'metal', n: 6 })) }) // the hinge
    pipe(k, [[.08, .04, .3], [.125, .03, .32], [.125, .03, .46], [.08, .04, .48]], .012); pipe(k, [[.075, .0, bend + .5], [.12, -.03, bend + .53], [.12, -.08, bend + .7], [.07, -.08, bend + .74]], .012)
    // a handspike lies along the girder in two clips
    k.at(-.02, .15, .35, () => k.rod(.018, .95, { axis: 'z', m: 'trim', n: 8 })); for (const z of [.5, 1.12]) k.at(-.02, .14, z, () => box(k, .055, .04, .03, { m: 'frame', b: .004 }))
    // the end: a deck, the curved spade with its ribs, and the clamp for the journey
    const h = .4 - y0; k.at(0, h + .012, l - .1, () => box(k, .34, .024, .34, { b: .006 }))
    const f = [[l + .05, h], [l + .095, h - .13], [l + .08, h - .27], [l + .01, -y0 + .015]]
    for (let i = 0; i < 3; i++) { const [a, b] = [f[i], f[i + 1]]; panel(k, [[-.23, a[1], a[0]], [.23, a[1], a[0]], [.23 - (i === 2 ? .04 : 0), b[1], b[0]], [-.23 + (i === 2 ? .04 : 0), b[1], b[0]]], { out: [0, 0, 1], th: .018, hi: i === 2 ? [2] : [] }) }
    for (const s of [1, 0, -1]) flank(k, s * .17, [[l - .22, h], [l + .05, h], [l + .07, h - .26], [l + .0, .03 - y0]], .016, { b: 0 })
    k.at(0, h + .07, l - .2, () => { k.lathe([[0, -.15], [.034, -.15], [.034, .15], [0, .15]], { axis: 'x', m: 'main', n: 12 }); for (const s of [1, -1]) k.at(s * .13, 0, 0, () => k.lathe([[0, -.02], [.058, -.02], [.058, .02], [0, .02]], { axis: 'x', m: 'main', n: 14, hi: [2] })) }); for (const s of [1, -1]) k.at(s * .14, h + .05, l - .02, () => box(k, .03, .1, .09, { b: .006 }))
    if (eye) { beam(k, [0, h - .02, l + .06], [0, h - .02, l + .26], .06, .05); k.at(0, h - .02, l + .33, () => k.lathe([[.05, -.024], [.085, -.024], [.085, .024], [.05, .024], [.05, -.024]], { m: 'metal', n: 16 })) } else pipe(k, [[-.1, h, l + .07], [-.1, h + .03, l + .2], [.1, h + .03, l + .2], [.1, h, l + .07]], .018)
  }, [0, PI - open, 0])
}

// 17-pounder: a very long smooth barrel that ends in a pear with two holes in each side, a tall flat shield that leans far back, with two spaced plates in front of it and a flap below, wings swept back, a square breech casing, box girder trails with a bend.
models['uk-gun-17pdr'] = {
  family: 'uk-gun-17pdr', real: true, paint: DRAB, paints: { ca: { main: '#66703f' }, us: { main: '#6b693f' } },
  build(rig, u) {
    const Y = 1.0, T = .1, E = .045 // the height of the bore at the trunnions, where they are, and how far the gun looks up
    roll(rig, [[.985, 0, .46, .25]], (k, r, w) => wheelLooks.british(k, r, w), { steer: 99 })
    rig.add('body', null, k => real(k, () => {
      // the axle in its casing, the saddle on it and the joints of the trails
      k.at(-.88, .46, 0, () => k.rod(.05, 1.76, { axis: 'x', m: 'main', n: 12 })); flank(k, 0, [[.2, .42], [.2, .58], [.1, .66], [-.2, .66], [-.3, .6], [-.3, .42], [-.1, .36], [.1, .36]], .96, { b: .02 })
      k.mirror(() => {
        flank(k, .6, [[.14, .38], [.16, .56], [.06, .62], [-.36, .62], [-.36, .38]], .22, { b: .016 }); k.at(.76, .46, 0, () => k.lathe([[0, -.05], [.12, -.05], [.13, -.03], [.13, .05], [0, .05]], { axis: 'x', m: 'main', n: 18, hi: [2] })); k.at(.7, .63, -.02, () => box(k, .1, .04, .16, { b: .008 }))
        boxTrail(k, [.6, .5, -.34], .46)
      })
      k.lathe([[.27, .66], [.27, .69], [.23, .71], [0, .71]], { m: 'main', n: 26, hi: [1] })
    }))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => {
      // the shield: a flat middle that leans back, wings that sweep back from it
      const z = y => .97 - (y - .42) * .49, wing = x => Math.max(0, x - .6) * .8, p = (x, y, d = 0) => [x, y + d * .44, z(y) - wing(Math.abs(x)) + d * .9], F = [0, .44, .898]
      panel(k, [p(.6, 1.6), p(.6, .42), p(-.6, .42), p(-.6, 1.6), p(-.03, 1.6), p(-.03, 1.54), p(.03, 1.54), p(.03, 1.6)], { out: [0, .4, 1], th: .012, hi: [3, 7] })
      for (const s of [1, -1]) { const q = panel(k, [[.6, 1.6], [.96, 1.5], [.98, 1.45], [.98, .42], [.965, .34], [.92, .29], [.86, .27], [.6, .27]].map(([x, y]) => p(s * x, y)), { out: [s * .6, .4, .7], th: .012, hi: [0, 1, 2] }); rivets(k, p(s * .63, 1.5), p(s * .63, .5), 9, q.n, .013); for (const [x, y] of [[.78, 1.02], [.86, 1.02], [.78, .94], [.86, .94]]) rivets(k, p(s * x, y), p(s * x, y), 1, q.n, .014); strap(k, [s * .19, 1.02, .16], [s * .8, 1.0, z(1.0) - .19], .045, .014) }
      // two more plates stand in front of it: the left one is longer and has the window of the sight, the right one ends over the cradle
      const D = .085, left = panel(k, [[.055, 1.585], [.585, 1.585], [.585, .47], [.17, .47], [.17, .92], [.15, 1.0], [.1, 1.05], [.055, 1.07]].map(([x, y]) => p(x, y, D)), { out: F, th: .014, hi: [0, 1, 2] }), right = panel(k, [[.045, 1.585], [-.585, 1.585], [-.585, .56], [-.17, .56], [-.17, .92], [-.15, 1.0], [-.1, 1.06], [0, 1.085], [.045, 1.075]].map(([x, y]) => p(x, y, D)), { out: F, th: .014, hi: [0, 1, 2] })
      for (const [s, y0, q] of [[1, .52, left], [-1, .61, right]]) { for (const [a, b, n] of [[1.54, 1.24, 4], [1.1, .8, 4], [.72, y0, 3]]) rivets(k, p(s * .56, a, D + .003), p(s * .56, b, D + .003), n, q.n, .013); for (const [x, y] of [[.3, y0 - .0], [.3, 1.55]]) k.at(...p(s * x, y, D / 2), () => box(k, .05, .05, D, { m: 'frame', b: 0 }), [-.456, 0, 0]) }
      windowIn(k, [[.14, 1.4], [.27, 1.4], [.27, 1.25], [.14, 1.25]].map(([x, y]) => p(x, y, D + .008)), F); k.at(...p(-.03, .5, -.02), () => brick(k, .36, .012, .012, { m: 'frame' }))
      // inside the shield: clips for the sight and the cleaning gear
      for (const [x, y] of [[-.42, 1.36], [-.42, 1.22], [.46, 1.24], [.46, 1.08]]) pipe(k, [[x - .06, y + .05, z(y) - .02], [x - .06, y - .02, z(y) - .1], [x + .06, y - .02, z(y) - .1], [x + .06, y + .05, z(y) - .02]], .011, 'metal')
      // the flap below, folded forward, with its two hooks
      const f = panel(k, [[.6, .43, .985], [.6, .4, 1.06], [.565, .345, 1.19], [.52, .335, 1.215], [-.52, .335, 1.215], [-.565, .345, 1.19], [-.6, .4, 1.06], [-.6, .43, .985]], { out: [0, 1, .5], th: .012, hi: [3] }); for (const s of [1, -1]) { put(k, [s * .44, .405, 1.06], f.n, () => { box(k, .025, .03, .16, { b: .004 }); k.at(0, .03, .06, () => box(k, .025, .07, .025, { b: .004 })) }); k.at(s * .2 - .06, .432, .99, () => k.rod(.012, .12, { axis: 'x', m: 'main', n: 6 })) }
      // the top carriage: two cheeks up to the trunnions, their caps, and the arc of the elevating gear seen in the gap of the shield
      k.at(0, .74, -.02, () => box(k, .56, .07, .6, { b: .015 }))
      k.mirror(() => { flank(k, .235, [[.62, .56], [.5, .74], [.2, 1.06], [.04, 1.06], [-.08, .92], [-.3, .76], [-.3, .7], [.4, .7]], .05, { b: .01 }); k.at(.24, Y, T, () => k.lathe([[0, 0], [.085, 0], [.085, .05], [.066, .07], [.04, .07], [.04, .05], [0, .05]], { axis: 'x', m: 'main', n: 18, hi: [2] })) })
      flank(k, 0, [[.56, .5], [.64, .76], [.62, .84], [.4, .84], [.34, .7], [.44, .5]], .12, { b: .012 }); for (const s of [1, -1]) strap(k, [s * .09, .8, .72], [s * .12, .5, .86], .07, .016, [0, .3, 1])
      // the layer's place at the left: a wheel for the height, a pierced dish for the side, the sight on its bracket; the mirror of it on the right is empty
      put(k, [.47, .86, -.16], [.55, .25, -.8], () => handWheel(k, .13, 'main')); pipe(k, [[.45, .84, -.09], [.42, .78, .3]], .02); pipe(k, [[.25, .9, -.0], [.44, .85, -.1]], .03)
      put(k, [.44, 1.05, -.06], [.2, .55, -.8], () => { k.lathe([[0, -.03], [.06, -.028], [.085, -.01], [.12, .02], [.13, .02], [.13, .035], [.115, .035], [.08, .008], [0, -.012]], { m: 'main', n: 20, hi: [5] }); k.one(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; k.at(Math.cos(a) * .056, -.006, Math.sin(a) * .056, () => k.lathe([[.019, 0], [0, .004]], { n: 8, m: 'ink' })) } }); k.at(0, 0, .085, () => k.lathe([[.014, 0], [.016, .06], [0, .065]], { m: 'trim', n: 8 })) }); pipe(k, [[.3, 1.0, .06], [.42, 1.04, -.03]], .03)
      k.at(.3, 1.19, .06, () => { box(k, .06, .3, .1, { b: .012 }); k.at(.05, .1, -.16, () => { k.lathe([[0, 0], [.036, 0], [.042, .02], [.042, .1], [.03, .12], [.03, .32], [.04, .34], [.04, .4], [0, .4]], { axis: 'z', m: 'frame', n: 12, hi: [2, 6] }); k.at(0, 0, .401, () => k.lathe([[.032, 0], [0, .003]], { axis: 'z', m: 'glass', n: 10 })) }); k.at(.05, .02, 0, () => box(k, .1, .06, .08, { b: .01 })); k.at(.0, .19, -.02, () => box(k, .08, .06, .07, { b: .01 })) })
    }))
    let end = 0
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, T, () => { cradle17(k); k.moving('recoil', [0, 0, 0], () => { end = gun17(k) }) }, [-E, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(E) * end) * M, (T + Math.cos(E) * end) * M]] }
    return { tur }
  },
}
