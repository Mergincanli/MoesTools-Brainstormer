// The British 17-pounder, ready to fire: trails open, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { inset } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { prism } from './armour.js'
import { M, beam, box, brick, gunTube, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'
// that file takes its helpers from here; what it gives back is only called when a model is built
import { cradle25 } from './uk-gun-25pdr.js'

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
 * A turned shape along +Z with holes in both its sides that you can look into: the muzzle brakes of the 17-pounder and the late 6-pounder. prof: [[radius, z]...], holes: [[z, radius]...], inner: the radius of the bore behind them.
 * A hole may also be [z, half its length, half its height, square]: square 0 is an oval, 1 has sharp corners.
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
      const S = hole ? 5 : Math.max(2, Math.round((b - a) / .02)), wide = hole ? Math.min(1.25, (hole[2] ?? hole[1]) * 1.18 / R(hole[0])) : 0
      for (const s of [0, PI]) { const from = s + (hole ? wide - PI / 2 : -PI / 2), to = s + (hole ? PI / 2 - wide : PI / 2), T = n / 2; for (let j = 0; j < T; j++) for (let q = 0; q < S; q++) { const A = lerp(from, to, j / T), B = lerp(from, to, (j + 1) / T), y = lerp(a, b, q / S), z = lerp(a, b, (q + 1) / S); quad([y, A], [y, B], [z, B], [z, A]) } }
      if (!hole) continue
      const N = 20, [zc, r, tall = r, sq = 0] = hole, h = r * 1.18, rim = j => { const t = j / N * 4, f = t % 1 * 2 - 1, k4 = Math.floor(t) % 4; return [[f, -1], [1, f], [-f, 1], [-1, -f]][k4] }
      for (const s of [PI / 2, -PI / 2]) for (let j = 0; j < N; j++) {
        const P = [j, j + 1].map(q => { const v = rim(q), l = Math.hypot(...v), [e, f] = v.map(c => lerp(c / l, c, sq)); return t => [zc + lerp(e * r, v[0] * h, t), s + lerp(f * tall / R(zc), v[1] * wide, t)] })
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

const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 28, ...o })
/** The wheel of this carriage: a deep disc with eight nuts around a flat boss and eight oval holes at its edge, a rim whose loose ring is held by four clamps, a long hub with the ring to pull it off. */
export const wheel17 = (k, r, w) => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'bar', rim: .58, n: 22 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'rubber' })
  lx(k, [[q, h * .5], [q * 1.03, h * .74], [q * .97, h * .82], [q * .92, h * .74], [q * .9, h * .5], [q * .87, h * .16], [q * .52, h * .16], [q * .5, h * .26], [q * .3, h * .28], [q * .28, h * .78], [q * .23, h * .82], [q * .22, h * 1.0], [q * .14, h * 1.04], [q * .13, h * 1.2], [0, h * 1.22]], { m: 'main', hi: [1, 6] })
  const at = (a, x, d, fn, t) => k.at(x, Math.cos(a) * q * d, Math.sin(a) * q * d, fn, t)
  k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; at(a, h * .17, .65, () => lx(k, [[r * .042, 0], [r * .038, r * .045], [r * .016, r * .05], [r * .014, r * .07], [0, r * .071]], { n: 6, m: 'metal' })) } })
  k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; put(k, [h * .165, 0, 0], [1, 0, 0], () => k.at(0, 0, q * .765, () => k.plate([[-.1, 0], [-.075, -.05], [.075, -.05], [.1, 0], [.075, .05], [-.075, .05]].map(([x, y]) => [x * q, y * q]), h * .02, { m: 'ink', b: 0 })), [0, Math.cos(a), Math.sin(a)]) } })
  k.one(() => { for (let i = 0; i < 4; i++) { const a = (i + .4) / 4 * PI * 2; k.at(0, 0, 0, () => k.at(h * .8, q * .93, 0, () => box(k, .03, q * .16, .07, { b: .005 })), [a, 0, 0]) } })
  k.at(h * .9, -q * .34, 0, () => lx(k, [[.016, -.007], [.032, -.007], [.032, .007], [.016, .007], [.016, -.007]], { n: 12, m: 'metal' }))
}
/** The pressed seat of a tractor, r its half width, the layer looks along +Z: hollow in the middle, high at the back, with rows of holes. Its middle at 0. */
export function seat(k, r = .17) {
  const N = 20, R = 5, on = (a, t) => { const x = Math.cos(a), z = Math.sin(a), d = t * r; return [x * d * (z < 0 ? 1 : .96), .045 * t * t + (z < 0 ? .075 * z * z * t ** 3 : -.02 * z * z * t ** 3 + (Math.abs(x) < .3 ? .02 * t ** 4 : 0)), z * d * .92] }
  k.one(() => { for (const up of [1, -1]) { begin(k, 'main'); for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, g = up > 0 ? 0 : -.012, p = (c, t) => { const v = on(c, t); return [v[0], v[1] + g, v[2]] }; face(k, p(a, j / R), p(b, j / R), p(b, (j + 1) / R), p(a, (j + 1) / R), [0, up, 0]) } } begin(k, 'main'); for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, p = on(a, 1), q = on(b, 1); face(k, p, q, [q[0], q[1] - .012, q[2]], [p[0], p[1] - .012, p[2]], [p[0], 0, p[2]]) } })
  k.one(() => { for (const [t, n] of [[.42, 6], [.68, 10]]) for (let i = 0; i < n; i++) { const [x, y, z] = on((i + .5) / n * PI * 2, t); k.at(x, y + .002, z, () => k.lathe([[r * .07, 0], [r * .07, .003], [0, .003]], { n: 7, m: 'ink' })) } }); k.at(0, -.03, 0, () => k.lathe([[.05, 0], [.05, .02], [0, .02]], { n: 10, m: 'main' }))
}
/** A hand wheel with five spokes and a knob, its middle at 0, its face along +Y (see put). */
const spokes5 = (k, r) => {
  k.one(() => { k.lathe(Array.from({ length: 9 }, (_, i) => { const a = PI / 2 - i / 8 * PI * 2; return [r - .012 + Math.cos(a) * .012, Math.sin(a) * .012] }), { n: 26, m: 'main' }) })
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; beam(k, [Math.cos(a) * .025, 0, Math.sin(a) * .025], [Math.cos(a) * (r - .012), 0, Math.sin(a) * (r - .012)], .02, .01, { b: 0 }) }
  k.lathe([[.026, -.03], [.03, .012], [.018, .02], [0, .02]], { n: 12, m: 'main' }); k.at(r - .014, .01, 0, () => k.lathe([[.012, 0], [.015, .05], [0, .058]], { n: 8, m: 'frame' }))
}

/** One leg of the box trail that opens, for the left side: a girder that runs level, then bends down to its spade. at: its hinge, open: how far it swings out (radians). eye: this leg carries the towing eye on its swivel; the other one has the clamp that grips it on the road. */
export function boxTrail(k, at, open, { l = 3.42, bend = 2.0, eye = false } = {}) {
  k.at(...at, () => {
    const y0 = at[1], h = .4 - y0, top = [[.0, .1], [bend, .115], [bend + .1, .1], [l - .42, .04 + h], [l - .1, h + .01]], low = [[l - .1, h - .13], [l - .42, h - .14], [bend + .1, -.115], [bend, -.105], [.1, -.105], [.0, -.07]]
    flank(k, 0, [...top, ...low].map(([z, y], i) => [z, y, [.075, .075, .075, .064, .062, .062, .064, .075, .075, .075, .075][i]]), .15, { b: .01 })
    // thin lips along the upper and the lower edge, a longer plate where it bends
    for (const s of [1, -1]) for (const [u, d] of [[top, .004], [low.slice().reverse(), -.004]]) { const c = s > 0 ? .078 : -.078; for (const [a, b, e] of [[u[0], u[u === top ? 1 : 2], 1], [u[u === top ? 2 : 3], u[u === top ? 3 : 4], .86]]) beam(k, [c, a[1] + d, a[0] + .02], [c * e, b[1] + d, b[0]], .014, .014, { b: 0 }) }
    for (const s of [1, -1]) flank(k, s * .078, [[bend - .32, .085], [bend - .28, .112], [bend + .0, .125], [bend + .1, .11], [bend + .34, .062], [bend + .36, .03], [bend + .1, .075], [bend, .09]], .012, { b: 0 })
    k.lathe([[0, -.16], [.055, -.16], [.055, .16], [0, .16]], { m: 'main', n: 14, hi: [2] }); k.at(0, .16, 0, () => k.lathe([[.032, 0], [.032, .03], [0, .035]], { m: 'metal', n: 6 })); k.at(-.07, -.03, .04, () => k.lathe([[0, -.045], [.03, -.045], [.052, -.03], [.052, 0]], { axis: 'x', m: 'main', n: 14, hi: [1] })) // the hinge
    // outside: a half-moon to lift it by, pairs of small staples, two brackets; on top a round socket
    put(k, [-.075, .0, .47], [0, 0, 1], () => k.plate(round([0, 0], .075, 0, PI, 8).map(([x, y]) => [-x, y]), .016, { b: .003 }), [0, 1, 0])
    for (const z of [.82, bend + .3]) for (const y of [.025, -.03]) { const v = y - (z > bend ? .08 : 0); pipe(k, [[-.07, v, z], [-.092, v, z + .005], [-.092, v, z + .075], [-.07, v, z + .08]], .008) } for (const [z, y] of [[1.3, .02], [1.52, -.04]]) k.at(-.09, y, z, () => box(k, .03, .05, .05, { b: .005 }))
    k.at(0, .108, bend - .42, () => { k.lathe([[.036, .004], [.036, .012], [.056, .012], [.056, 0]].reverse(), { m: 'main', n: 16 }); k.lathe([[.036, .005], [0, .005]], { m: 'ink', n: 14 }) })
    // the end of the leg: two plates with a round boss lie on it, the pin of the spade between them, its lever along the outside
    for (const s of [1, -1]) { flank(k, s * .092, [[l - .35, h - .04], [l - .355, h + .09], [l - .33, h + .14], [l - .28, h + .165], [l - .1, h + .16], [l - .065, h + .13], [l - .06, h - .02]], .018, { b: .004 }); k.at(s * .1, h + .085, l - .11, () => { lx(k, [[.022, .018], [.032, .018], [.04, .012], [.05, .012], [.05, 0]].reverse().map(([a, x]) => [a, x * s]), { m: 'main', n: 16 }); lx(k, [[.026, .009 * s], [0, .009 * s]], { m: 'ink', n: 12 }) }); k.at(s * .1, h + .07, l - .22, () => lx(k, [[.02, 0], [.02, .014 * s], [0, .016 * s]], { m: 'main', n: 6 })) }
    k.at(-.14, h + .03, l - .33, () => k.rod(.036, .28, { axis: 'x', m: 'main', n: 14 })); pipe(k, [[-.14, h + .03, l - .33], [-.155, h + .03, l - .37], [-.125, h + .02, l - .5], [-.125, h - .02, l - .62]], .013); k.at(-.08, h + .1, l - .11, () => k.rod(.034, .16, { axis: 'x', m: 'main', n: 12 }))
    // the spade: a deck that gets wide to the back, a blade below it that is hollow to the rear, cheeks that make a plough of it
    k.at(0, h - .012, 0, () => k.plate([[-.1, l - .3], [-.255, l + .12], [-.255, l + .16], [-.15, l + .16], [-.1, l + .1], [.1, l + .1], [.15, l + .16], [.255, l + .16], [.255, l + .12], [.1, l - .3]], .022, { b: .004 }))
    const f = [[h - .005, .155], [h - .1, .085], [h - .22, .05], [-y0 + .012, .055]], P = (i, j) => { const u = i / 4 - 1; return [u * (.25 - (j === 3 ? .012 : 0)), f[j][0], l + f[j][1] - .1 * (1 - u * u)] }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) panel(k, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], { out: [0, .1, 1], th: .016, hi: j === 2 ? [2] : [] })
    for (const s of [1, -1]) for (const q of [[[.1, h - .02, -.28], [.25, h - .02, .14], [.25, f[1][0], f[1][1]], [.12, h - .15, -.13]], [[.12, h - .15, -.13], [.25, f[1][0], f[1][1]], [.25, f[2][0], f[2][1]], [.238, f[3][0], f[3][1] - .01]]]) panel(k, q.map(([x, y, z]) => [x * s, y, l + z]), { out: [s, 0, -.4], th: .012 })
    if (eye) {
      // the swivel of the towing eye in its round housing, a tube on top, the big ring
      flank(k, 0, [[l + .02, h + .0], [l + .32, h + .02], [l + .38, h - .02], [l + .35, h - .09], [l + .26, h - .12], [l + .06, h - .12]], .19, { b: .012 })
      bar(k, [[-.09, 0], [.09, 0], [.09, .06], ...round([0, .06], .09, PI / 2, -PI / 2, 8), [-.09, .06]].map(([x, y]) => [x, y]), 0, .01, { b: 0 }); k.at(0, h + .005, l + .03, () => { bar(k, [[-.095, 0], [.095, 0], ...round([0, .045], .095, PI / 2, -PI / 2, 8)], 0, .3, { b: .012, to: .72 }) }); k.at(-.05, h + .135, l + .16, () => { k.at(0, 0, -.09, () => k.lathe([[.026, 0], [.034, 0], [.034, .19], [.026, .19]], { axis: 'z', m: 'main', n: 12 })); k.lathe([[.026, .098], [0, .098]], { axis: 'z', m: 'ink', n: 10 }); k.at(.0, -.03, .02, () => box(k, .05, .05, .05, { b: .006 })) }, [-.12, .2, 0])
      k.at(0, h + .035, l + .33, () => k.lathe([[.055, 0], [.055, .045], [.038, .055], [.03, .055], [.03, .09], [0, .095]], { axis: 'z', m: 'main', n: 14, hi: [1] })); k.at(0, h + .035, l + .49, () => k.lathe(Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI * 2; return [.068 - Math.cos(a) * -.022, Math.sin(a) * .022] }), { m: 'metal', n: 22 }))
    } else {
      k.at(0, h + .065, l - .02, () => { k.lathe([[.04, 0], [.056, 0], [.056, .3], [.066, .305], [.066, .34], [.04, .34]], { axis: 'z', m: 'main', n: 16, hi: [2] }); k.lathe([[.045, .338], [0, .338]], { axis: 'z', m: 'ink', n: 12 }) }, [-.05, 0, 0]); flank(k, 0, [[l + .04, h], [l + .3, h + .005], [l + .28, h - .05], [l + .06, h - .1]], .12, { b: .01 })
      pipe(k, [[.05, h + .12, l + .02], [.05, h + .15, l + .06], [.05, h + .15, l + .22]], .022, 'main', 8); for (const z of [.06, .2]) k.at(.02, h + .11, l + z, () => box(k, .12, .09, .025, { b: .005 }))
    }
  }, [0, PI - open, 0])
}

// 17-pounder: a very long smooth barrel that ends in a pear with two holes in each side, a tall flat shield that leans far back, with two spaced plates in front of it and a flap below, wings swept back, a square breech casing, box girder trails with a bend.
models['uk-gun-17pdr'] = {
  family: 'uk-gun-17pdr', real: true, paint: DRAB, paints: { ca: { main: '#66703f' }, us: { main: '#6b693f' } },
  build(rig, u) {
    const Y = 1.0, T = .1, E = .045 // the height of the bore at the trunnions, where they are, and how far the gun looks up
    roll(rig, [[.985, 0, .46, .25]], wheel17, { steer: 99 })
    rig.add('body', null, k => real(k, () => {
      // the axle in its casing, the saddle on it and the joints of the trails
      k.at(-.88, .46, 0, () => k.rod(.05, 1.76, { axis: 'x', m: 'main', n: 12 })); flank(k, 0, [[.2, .42], [.2, .58], [.1, .66], [-.2, .66], [-.3, .6], [-.3, .42], [-.1, .36], [.1, .36]], .96, { b: .02 })
      k.mirror(s => {
        flank(k, .6, [[.14, .38], [.16, .56], [.06, .62], [-.36, .62], [-.36, .38]], .22, { b: .016 }); k.at(.76, .46, 0, () => k.lathe([[0, -.05], [.12, -.05], [.13, -.03], [.13, .05], [0, .05]], { axis: 'x', m: 'main', n: 18, hi: [2] })); k.at(.7, .63, -.02, () => box(k, .1, .04, .16, { b: .008 }))
        boxTrail(k, [.6, .5, -.34], .46, { eye: s > 0 })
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
      put(k, [.47, .86, -.16], [.55, .25, -.8], () => spokes5(k, .14)); pipe(k, [[.45, .84, -.09], [.42, .78, .3]], .02); pipe(k, [[.25, .9, -.0], [.44, .85, -.1]], .03)
      put(k, [.44, 1.06, -.06], [.2, .45, -.86], () => {
        k.lathe([[0, -.03], [.05, -.03], [.1, -.012], [.13, .012], [.142, .012], [.142, .028], [.128, .03], [.095, .006], [.05, -.008], [.034, -.008], [.034, .012], [0, .014]], { m: 'main', n: 26, hi: [4] }); k.one(() => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.at(Math.cos(a) * .072, -.0015, Math.sin(a) * .072, () => k.lathe([[.0125, 0], [.0125, .003], [0, .003]], { n: 8, m: 'ink' }), [0, 0, 0]) } })
        k.at(0, .02, .112, () => k.lathe([[.012, 0], [.015, .055], [0, .062]], { m: 'frame', n: 8 }))
      }); pipe(k, [[.3, 1.0, .06], [.42, 1.04, -.03]], .03)
      // his seat: a pressed tractor seat with rows of holes, on an arm that comes from the saddle
      pipe(k, [[.3, .7, -.22], [.4, .7, -.36], [.42, .72, -.56], [.42, .79, -.6]], .024, 'main', 8); k.at(.42, .795, -.6, () => seat(k, .17))
      // the guard on the right of the breech, with the box of the firing gear on it
      flank(k, -.235, [[-1.02, .8], [-1.0, .9], [-.95, .93], [-.88, .9], [-.72, .83], [-.3, .84], [-.28, .74], [-.98, .74]], .014, { b: .003 }); k.at(-.25, .795, -.42, () => box(k, .045, .09, .24, { b: .008 })); k.at(-.25, .83, -.8, () => lx(k, [[0, -.03], [.03, -.03], [.03, 0], [0, 0]], { m: 'main', n: 10 })); rivets(k, [-.274, .82, -.5], [-.274, .82, -.34], 3, [-1, 0, 0], .01); k.at(-.2, .78, -.34, () => box(k, .08, .05, .05, { b: .006 }))
      // the stays that hold the shield: an upright plate on each side of the cradle
      for (const s of [1, -1]) flank(k, s * .36, [[.12, .98], [.13, 1.3], [.18, 1.38], [z(1.38) - .015, 1.42], [z(1.32) - .015, 1.32], [.24, 1.28], [.2, 1.2], [.2, .98]], .014, { b: .003 })
      k.at(.3, 1.19, .06, () => { box(k, .06, .3, .1, { b: .012 }); k.at(.05, .1, -.16, () => { k.lathe([[0, 0], [.036, 0], [.042, .02], [.042, .1], [.03, .12], [.03, .32], [.04, .34], [.04, .4], [0, .4]], { axis: 'z', m: 'frame', n: 12, hi: [2, 6] }); k.at(0, 0, .401, () => k.lathe([[.032, 0], [0, .003]], { axis: 'z', m: 'glass', n: 10 })) }); k.at(.05, .02, 0, () => box(k, .1, .06, .08, { b: .01 })); k.at(.0, .19, -.02, () => box(k, .08, .06, .07, { b: .01 })) })
    }))
    let end = 0
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, T, () => { cradle17(k); k.moving('recoil', [0, 0, 0], () => { end = gun17(k) }) }, [-E, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(E) * end) * M, (T + Math.cos(E) * end) * M]] }
    return { tur }
  },
}

// ================================================================ the Pheasant: this gun on the carriage of the 25-pounder
/** Desert sand of 1943. trim: rope, wood and leather. */
export const SAND = { main: '#c9a866', frame: '#5b4f3a', trim: '#8a6238', panel: '#a98a52', metal: '#6d6a62', rubber: '#383634', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

/** The first muzzle brake of the 17-pounder: a plain neck, a bulb with a flat nose and two nearly square windows in each side. It starts at z on a tube of radius r; l long. Returns where it ends. */
export function earlyBrake(k, z, r = .0625, l = .405) {
  const P = [[1.25, 0], [1.28, .25], [1.42, .38], [1.6, .52], [1.7, .66], [1.7, .8], [1.56, .91], [1.3, .98], [1.1, 1]].map(([a, t]) => [a * r, z + t * l])
  pierced(k, P, [[z + l * .45, .044, .05, .55], [z + l * .745, .052, .058, .55]], r * .8, { n: 26 }); bore(k, z + l, r * 1.1, r * .82); return z + l
}
/**
 * The gun of the Pheasant: a round barrel without the square casing, thick at the back, a collar that sits on the slide, the slide itself, a tall breech ring far behind the trunnions, and behind the muzzle brake a weight of two half shells that are bolted around the tube. Same frame as gun17(). Returns where the muzzle is.
 */
export function gunPheasant(k) {
  const z = 2.58, r = .064, w = .245
  gunTube(k, [[-1.06, .128], [-.99, .128], [-.985, .118], [-.2, .117], [-.06, .107], [.9, .096], [1.03, .092], [1.04, .084], [z, r], [z + w, r]], { bore: .03, n: 24 })
  for (const [a, b, q] of [[-.67, -.565, .136], [.93, .995, .112]]) k.lathe([[q * .84, a - .004], [q, a], [q, b], [q * .84, b + .004]], { axis: 'z', m: 'main', n: 24, hi: [0, 2] })
  // the weight: two halves with a gap between them, in each four pockets with a nut (two on a side)
  for (const s of [1, -1]) {
    const H = round([0, 0], r * 1.72, s > 0 ? -PI / 2 + .035 : PI / 2 + .035, s > 0 ? PI / 2 - .035 : PI * 1.5 - .035, 12); bar(k, [...H, ...round([0, 0], r * .98, s > 0 ? -PI / 2 + .06 : PI / 2 + .06, s > 0 ? PI / 2 - .06 : PI * 1.5 - .06, 8).reverse()], z, z + w, { b: .008 })
    for (const x of [1, -1]) for (const d of [.07, .175]) { const a = s * .5, n = [x * Math.cos(a), Math.sin(a), 0], c = [n[0] * r * 1.7, n[1] * r * 1.7, z + d]; put(k, c, n, () => { k.at(0, .002, 0, () => k.plate([[-.021, -.024], [.021, -.024], [.021, .012], [.012, .024], [-.012, .024], [-.021, .012]].map(([p, q]) => [p, q * s]), .003, { m: 'ink', b: 0 })); k.at(0, .002, -.006 * s, () => k.lathe([[.013, 0], [.013, .006], [0, .007]], { m: 'main', n: 6 })) }, [0, s, 0]) }
  }
  k.lathe([[r, z + w], [r * 1.38, z + w + .004], [r * 1.38, z + w + .03], [r * 1.25, z + w + .035]], { axis: 'z', m: 'main', n: 22, hi: [2] }); const end = earlyBrake(k, z + w + .034)
  // the slide below the barrel, that runs in the cradle; the feet of the two collars stand on it
  k.at(0, -.135, .18, () => box(k, .15, .05, 1.66, { b: .008 })); k.at(0, -.13, .962, () => box(k, .1, .1, .062, { b: .01 })); k.at(0, -.13, -.617, () => box(k, .2, .11, .1, { b: .012 })); for (const s of [1, -1]) k.at(s * .118, -.02, -.617, () => box(k, .045, .14, .09, { b: .008 }))
  k.at(-.09, -.19, -.73, () => box(k, .07, .09, .13, { b: .01 })); k.at(-.1, -.17, -.8, () => k.rod(.024, .09, { axis: 'z', m: 'metal', n: 10 }))
  // the breech ring: a tall block, solid in front; behind two cheeks with the steel block between them, which has a round bay above
  const t = .205, d = -.32, h = .2, A = -1.38, B = -1.17, F = -1.04; bar(k, [[-h, d], [h, d], [h, t - .03], [h - .03, t], [.03 - h, t], [-h, t - .03]], B, F, { b: .012 })
  for (const s of [1, -1]) bar(k, [[.088 * s, d], [h * s, d], [h * s, t - .04], [(h - .04) * s, t], [.088 * s, t]], A, B, { b: .012 })
  bar(k, [[-.085, d - .015], [.085, d - .015], [.085, t - .02], [.066, t - .02], [.066, .06], ...round([0, .06], .066, PI / 2, PI * 1.5, 8), [-.066, t - .02], [-.085, t - .02]], A + .012, B, { m: 'metal', b: .006 })
  k.at(0, .05, B - .002, () => k.lathe([[0, -.004], [.064, -.004]], { axis: 'z', m: 'ink', n: 16 })); k.at(0, -.09, A + .01, () => { k.lathe([[0, -.045], [.02, -.045], [.022, -.02], [.036, -.016], [.036, 0]], { axis: 'z', m: 'metal', n: 12 }); k.at(.02, -.07, -.018, () => box(k, .05, .07, .03, { m: 'metal', b: .006 })); k.at(0, -.17, -.012, () => box(k, .07, .05, .03, { m: 'metal', b: .006 })) }); k.at(.0, d - .03, A + .06, () => box(k, .05, .045, .06, { m: 'metal', b: .008 }))
  // at its right the bar of the breech lever, from top to foot, with the axle of the crank below; at its left the plates and the rod that close the block again
  k.at(-h - .012, -.055, F - .03, () => box(k, .026, .53, .05, { b: .006 })); flank(k, -h + .03, [[F - .05, d], [F + .06, d], [F + .07, d + .05], [F + .03, d + .09], [F, d + .14], [F - .05, d + .14]], .07, { b: .008 }); pipe(k, [[-h - .012, .2, F - .03], [-h - .012, .245, F - .035], [-h - .004, .29, F - .05]], .012, 'metal'); k.at(-h - .004, .29, F - .05, () => k.lathe([[.013, 0], [.018, .015], [.018, .05], [0, .06]], { m: 'metal', n: 8 }))
  k.at(-h - .004, -.06, F - .09, () => k.lathe([[0, -.012], [.02, -.01], [.02, .0]], { axis: 'x', m: 'ink', n: 12 })); k.at(-h - .02, d + .12, F + .02, () => k.rod(.022, .07, { axis: 'x', m: 'metal', n: 10 }))
  pipe(k, [[.14, t + .025, A + .02], [.14, t + .025, F - .02]], .012, 'metal'); for (const q of [A + .03, F - .04]) k.at(.14, t + .024, q, () => k.lathe([[.016, -.02], [.026, -.016], [.026, .016], [.016, .02]], { axis: 'z', m: 'metal', n: 8 })); for (const y of [.13, -.05, -.24]) k.at(h + .008, y, A + .07, () => box(k, .03, .05, .1, { m: 'metal', b: .006 })); k.at(h + .02, -.055, A + .1, () => k.lathe([[.012, -.2], [.012, .2]], { m: 'metal', n: 7 }))
  return end
}
/** The shield of the 25-pounder as the Pheasant wore it: its slot is open to the upper edge, and the strip above is folded back on its hinges and lies level. Returns { on(x, y): a place on it, n }. */
export function shieldPheasant(k) {
  const z = y => .5 - (y - .5) * .4, n = [0, .37, .93], p = (x, y, d = 0) => [x, y + d * .37, z(y) + d * .93], on = (x, y) => p(x, y, .001), T = 1.53, back = (x, y, d = 0) => [x, y - d * .37, z(y) - .014 - d * .93]
  for (const s of [1, -1]) {
    panel(k, [[.0, T], [.94, T], [.975, 1.02], [.97, .99], [.905, .98], [.9, .5], [.87, .47], [.25, .5], [.1, .74], [0, .74], [0, .84], [.175, .84], [.17, 1.4], [.11, 1.475], [0, 1.475]].map(([x, y]) => p(s * x, y)), { out: n, th: .014, hi: [1, 2, 4] })
    // the strip, folded back: its lower face is the one that looked forward
    panel(k, [[.0, .13], [.09, .13], [.12, .155], [.17, .155], [.2, .18], [.88, .18], [.915, .15], [.935, 0], [0, 0]].map(([x, d]) => [s * x, T + .014 - d * .1, z(T) - .004 - d]), { out: [0, 1, 0], th: .012, hi: [4, 5, 6] })
    for (const [a, b, c] of [[[.84, 1.48], [.84, 1.38], 3], [[.6, 1.48], [.72, 1.48], 2], [[.84, .9], [.84, .55], 5], [[.26, .8], [.55, .8], 4], [[.3, .6], [.42, .52], 2], [[.24, 1.0], [.24, .9], 2], [[.6, .72], [.6, .58], 3], [[.52, 1.34], [.52, 1.16], 3], [[.66, 1.14], [.66, 1.02], 2]]) rivets(k, on(s * a[0], a[1]), on(s * b[0], b[1]), c, n, .013)
    for (const x of [.4, .88]) { k.at(s * x - .04, T + .008, z(T) + .002, () => k.rod(.014, .08, { axis: 'x', m: 'main', n: 7 })); flank(k, s * x, [[z(T) + .012, T + .01], [z(T), T + .035], [z(T) - .05, T + .03], [z(T) - .07, T + .01]], .05, { b: .003 }) }
    for (const [x, y] of [[.7, 1.36], [.66, .78]]) put(k, on(s * x, y), n, () => pipe(k, [[0, 0, -.035], [0, .03, -.03], [0, .03, .03], [0, 0, .035]], .009, 'main', 5))
  }
  // the arched window of the sight, left of the gun
  put(k, on(.4, 1.31), n, () => { const w = [[-.06, -.1], [.06, -.1], [.06, .05], ...round([0, .05], .06, PI / 2, -PI / 2, 8), [-.06, .05]]; k.plate(w, .003, { m: 'ink', b: 0 }) }); put(k, back(.4, 1.31), n.map(v => -v), () => k.plate([[-.06, -.1], [.06, -.1], [.06, .05], ...round([0, .05], .06, PI / 2, -PI / 2, 8), [-.06, .05]], .003, { m: 'ink', b: 0 }))
  // behind the right half: a small box, a hook, two angles for a case, the basket of leather straps
  const at = (x, y, d) => back(x, y, d); k.at(...at(-.68, 1.27, .045), () => box(k, .2, .075, .07, { b: .008 }), [-.38, 0, 0]); k.at(...at(-.34, 1.3, .03), () => box(k, .2, .05, .05, { b: .006 }), [-.38, 0, 0]); pipe(k, [at(-.28, 1.27, .0), at(-.28, 1.19, .07), at(-.4, 1.17, .08), at(-.42, 1.24, .02)], .012)
  for (const x of [-.46, -.66]) { k.at(...at(x, 1.05, .012), () => box(k, .045, .17, .016, { b: 0 }), [-.38, 0, 0]); k.at(...at(x - (x < -.5 ? .06 : -.05), .975, .06), () => box(k, .14, .014, .1, { b: 0 }), [-.38, 0, 0]) }
  for (const y of [.84, .72]) pipe(k, [at(-.42, y, 0), at(-.43, y, .11), at(-.6, y, .11), at(-.62, y, 0)], .013, y > .8 ? 'trim' : 'main', 6); for (const x of [-.44, -.59]) beam(k, at(x, .86, .11), at(x, .7, .11), .03, .012, { b: 0 })
  return { on, n }
}
/** A rope through points: a round cord with the slanting lines of its strands. */
const rope = (k, P, r, m = 'trim') => { pipe(k, P, r, m, 6); const n = [0, .37, .93]; k.one(() => { begin(k, 'frame'); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(...sub(b, a)), c = Math.max(1, Math.round(l / .05)); for (let j = 0; j < c; j++) { const q = a.map((v, e) => lerp(v, b[e], (j + .5) / c)), g = (x, y) => [q[0] + x, q[1] + y * .93 + n[1] * r * 1.03, q[2] - y * .37 + n[2] * r * 1.03]; face(k, g(-r * .62, -.011), g(r * .62, .006), g(r * .62, .012), g(-r * .62, -.005), n) } } }) }
/** What hangs in front of the right half of this shield: a shovel, and the tow rope in a long bundle with its iron eyes and chain. */
export function kitPheasant(k, { on, n }) {
  const m = 'trim', at = (x, y, d) => on(x, y).map((v, i) => v + n[i] * d)
  for (const [i, x] of [-.305, -.33, -.355, -.38, -.405, -.43, -.455].entries()) { const u = (x + .38) / .075, d = i % 2 ? .034 : .052; rope(k, [at(-.38 + u * .025, 1.4, .03), at(-.38 + u * .066, 1.3, d), at(x, 1.1, d), at(-.38 + u * .06, .96, d), at(x - .0, .8, d), at(-.38 + u * .085, .56, d), at(-.38 + u * .05, .4 + u * u * .07, d + .02)], .0165, m) }
  put(k, at(-.38, .96, .06), n, () => box(k, .2, .05, .045, { m: 'frame', b: .01 })); put(k, at(-.38, 1.41, .025), n, () => pipe(k, [[-.03, -.02, .02], [-.03, .05, .02], [.03, .05, .02], [.03, -.02, .02]], .012)); for (const s of [1, -1]) put(k, at(-.38 + s * .045, .8, .095), n, () => k.lathe(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI * 2; return [.033 + Math.cos(a) * .01, Math.sin(a) * .01] }), { m: 'metal', n: 12 }))
  k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 7; i++) k.at(...at(-.38 + s * .035, .74 - i * .042, .085), () => k.lathe([[.011, -.008], [.024, -.008], [.024, .008], [.011, .008], [.011, -.008]], { axis: i % 2 ? 'x' : 'z', m: 'metal', n: 8 })) })
  const a = at(-.79, 1.38, .05), b = at(-.69, .76, .05); k.at(...a, () => box(k, .17, .035, .035, { m, b: .008 }), [0, 0, -.17]); beam(k, a, b, .035, .035, { m, b: .006 }); put(k, at(-.667, .63, .05), n, () => k.at(0, 0, 0, () => k.plate([[-.1, .11], [-.045, .125], [.045, .125], [.1, .11], [.1, -.06], [.05, -.13], [0, -.155], [-.05, -.13], [-.1, -.06]], .012, { m: 'metal', b: .003 }), [0, .17, 0])); for (const [x, y] of [[-.755, 1.14], [-.71, .84]]) put(k, at(x, y, .05), n, () => box(k, .08, .05, .03, { m: 'frame', b: .004 }))
}
/** The box trail of the 25-pounder in action, its platform left behind: two riveted girders that bend down to the spade, the arms that held the platform with their hole, a riveted plate over the end, the towing eye. Without the padded roll; the brackets of it stand on the girders. foot: how deep the spade reaches. */
export function trailPheasant(k, { foot = 0 } = {}) {
  const Z = [.42, .0, -.43, -1.45, -1.72, -1.96, -2.27, -2.48, -2.62], hi = [.8, .748, .69, .54, .49, .41, .26, .165, .1], lo = [.5, .46, .42, .345, .305, .215, .085, .055, .04], g = foot, last = Z.length - 1
  const read = L => z => { let i = 0; while (i < last - 1 && z < Z[i + 1]) i++; return lerp(L[i], L[i + 1], (Z[i] - z) / (Z[i] - Z[i + 1])) }, up = read(hi), dn = read(lo), half = z => (z > -1.72 ? .37 : lerp(.37, .21, (-1.72 - z) / .9))
  for (const s of [1, -1]) {
    k.one(() => { begin(k); for (const [d, e] of [[.032, 1], [-.032, -1]]) for (let i = 0; i < last; i++) { const p = (j, L) => [s * (half(Z[j]) + d), L[j], Z[j]]; face(k, p(i, hi), p(i + 1, hi), p(i + 1, lo), p(i, lo), [s * e, 0, 0]) } })
    for (const L of [hi, lo]) for (let i = 0; i < last; i++) beam(k, [s * half(Z[i]), L[i], Z[i]], [s * half(Z[i + 1]), L[i + 1], Z[i + 1]], .09, .016, { b: 0 })
    for (const [a, b, c] of [[.0, -1.42, 16], [-1.54, -1.74, 3], [-1.8, -1.96, 3], [-2.04, -2.26, 4], [-2.33, -2.56, 4]]) for (const [f, d] of [[up, -.03], [dn, .03]]) if (d < 0 || b > -1.8 || a < -2.3) rivets(k, [s * (half(a) + .033), f(a) + d, a], [s * (half(b) + .033), f(b) + d, b], c, [s, 0, 0], .0125)
    // the arm for the platform with its hole, the rod that stays it, and the empty hangers of the platform
    const y = z => .412 + (z + 1.96) * .484, w = panel(k, [[.32, -1.96], [.5, -1.98], [.66, -2.12], [.66, -2.22], [.55, -2.34], [.27, -2.32]].map(([x, z]) => [s * x, y(z) + .012, z]), { out: [0, 1, -.3], th: .018, hi: [1, 2, 3] })
    put(k, [s * .49, y(-2.15) + .012, -2.15], w.n, () => { k.lathe([[.066, .003], [.078, .003], [.078, .008], [.066, .01]], { n: 16, m: 'main' }); k.lathe([[.067, .004], [0, .005]], { n: 16, m: 'ink' }) }); pipe(k, [[s * .41, .42, -1.56], [s * .43, .4, -1.64], [s * .655, y(-2.15) + .02, -2.15]], .016)
    k.at(s * .37, up(-1.08) + .01, -1.08, () => { k.lathe([[.045, 0], [.062, 0], [.062, .022], [.045, .022], [.045, 0]], { n: 14, m: 'main', hi: [2] }); k.lathe([[.046, .012], [0, .012]], { n: 12, m: 'ink' }) })
    k.at(s * .42, up(-.76) - .02, -.76, () => { box(k, .05, .08, .1, { b: .006 }); k.at(0, .05, 0, () => k.lathe([[0, -.05], [.022, -.05], [.022, .05], [0, .05]], { axis: 'x', m: 'main', n: 10 })); pipe(k, [[.0, .05, .0], [s * .03, .05, -.02], [s * .03, .05, -.13]], .011, 'metal', 6) })
    k.at(s * .4, dn(-1.5) - .02, -1.5, () => { box(k, .09, .15, .12, { b: .008 }); beam(k, [0, -.04, -.02], [0, -.2, -.17], .07, .05, { m: 'panel' }) }); beam(k, [s * .3, dn(-1.28) - .01, -1.28], [s * .1, .2, -.2], .045, .022, { b: 0 })
    // the bracket of the roll that is not there
    k.at(s * .37, up(-1.68), -1.68, () => { box(k, .07, .1, .07, { b: .008 }); k.at(s * .0, .03, -.04, () => k.lathe([[0, -.045], [.02, -.045], [.02, .045], [0, .045]], { axis: 'x', m: 'metal', n: 8 })) })
  }
  // two tubes with the cleaning staves lie along the right side
  for (const d of [0, .058]) pipe(k, [[-.434, .535 - d, -.56], [-.434, .412 - d, -1.5]], .023, 'main', 10); for (const [z, y] of [[-.6, .5], [-1.44, .398]]) k.at(-.432, y, z, () => box(k, .06, .15, .035, { b: .005 }))
  // the plate that covers the girders from the bend on, its rows of rivets and its staples
  for (const [a, b] of [[-1.78, -1.96], [-1.96, -2.27], [-2.27, -2.48], [-2.48, -2.62]]) panel(k, [[half(a), a], [half(b), b], [-half(b), b], [-half(a), a]].map(([x, z]) => [x, up(z) + .008, z]), { out: [0, 1, 0], th: .012 })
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
  // the swivel with its two sockets for the handspike, the catch above it and the big ring
  k.at(0, .165, -2.52, () => {
    box(k, .2, .11, .17, { b: .014 }); for (const s of [1, -1]) k.at(s * .1, .055, .0, () => { k.lathe([[.026, -.085], [.04, -.085], [.04, .085], [0, .085]], { axis: 'z', m: 'metal', n: 12, hi: [1] }); k.lathe([[.028, -.08], [0, -.08]].reverse(), { axis: 'z', m: 'ink', n: 10 }) }, [.18, 0, 0])
    for (const s of [1, -1]) flank(k, s * .035, [[.06, .04], [.02, .16], [-.03, .165], [-.06, .12], [-.07, .04]], .016, { b: .003 }); k.at(0, .135, -.01, () => k.lathe([[0, -.06], [.024, -.06], [.024, .06], [0, .06]], { axis: 'x', m: 'metal', n: 10 })); k.at(0, .0, -.1, () => k.lathe([[.05, .02], [.05, -.02], [.034, -.045], [0, -.045]].reverse(), { axis: 'z', m: 'metal', n: 12 }))
    k.at(0, -.012, -.2, () => k.lathe(Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI * 2; return [.07 + Math.cos(a) * .022, Math.sin(a) * .022] }), { m: 'metal', n: 22 }), [-.12, 0, 0])
  })
}
/** The middle of that carriage: the axle, the riveted side plates with the trunnions, the shackle in front, the two brake levers that lie back along the right girder. */
export function saddlePheasant(k, { T = .1, Y = 1.13 } = {}) {
  k.at(-.78, .46, 0, () => k.rod(.062, 1.56, { axis: 'x', m: 'main', n: 14 })); k.at(-.3, .46, 0, () => k.lathe([[0, 0], [.1, 0], [.12, .03], [.12, .57], [.1, .6], [0, .6]], { axis: 'x', m: 'main', n: 16, hi: [1, 3] })); for (const s of [1, -1]) k.at(s * .7, .46, 0, () => k.lathe([[0, -.05], [.11, -.05], [.12, -.03], [.12, .05], [0, .05]], { axis: 'x', m: 'main', n: 16, hi: [2] }))
  for (const s of [1, -1]) {
    const out = p => (s > 0 ? p : p.map(([r, x]) => [r, -x]).reverse())
    // a plate that rises in a hollow curve from the girder to the trunnion, a thick edge along its back, a collar of rivets round the bearing
    const back = [[T - .075, Y + .05], [T - .1, Y - .03], [-.06, Y - .12], [-.17, Y - .24], [-.29, Y - .31], [-.37, Y - .35]]
    flank(k, s * .3, [[.44, .44], [.4, .74], [.2, Y - .02], [T + .085, Y + .05], [T + .04, Y + .085], [T - .04, Y + .085], ...back, [-.37, .66], [-.2, .56], [.1, .38], [.34, .38]], .05, { b: .01 }); for (let i = 1; i < back.length - 1; i++) beam(k, [s * .31, back[i][1], back[i][0]], [s * .31, back[i + 1][1], back[i + 1][0]], .1, .02, { b: 0 })
    k.at(s * .32, Y, T, () => { k.lathe(out([[.046, 0], [.085, 0], [.085, .045], [.06, .06], [.046, .06]]), { axis: 'x', m: 'main', n: 18 }); k.lathe(out([[.047, .03], [0, .03]]), { axis: 'x', m: 'ink', n: 14 }) }); k.one(() => { for (let i = 0; i < 7; i++) { const a = PI * (.62 + i * .13); k.at(s * .327, Y + Math.cos(a) * .118, T + Math.sin(a) * .118, () => k.lathe(out([[.0125, 0], [0, .01]]), { axis: 'x', m: 'main', n: 5 })) } })
    rivets(k, [s * .327, .5, .4], [s * .327, .72, .37], 4, [s, 0, 0], .012); rivets(k, [s * .327, .8, .33], [s * .327, Y - .08, .2], 4, [s, 0, 0], .012); rivets(k, [s * .327, Y - .19, -.06], [s * .327, Y - .36, -.26], 4, [s, 0, 0], .012); rivets(k, [s * .327, .76, -.3], [s * .327, .76, .2], 7, [s, 0, 0], .012); beam(k, [s * .3, .42, .3], [s * .3, .6, .48], .06, .04); for (const y of [.55, .7]) k.at(s * .38, y, -.1, () => box(k, .12, .03, .2, { b: .006 }))
  }
  k.at(0, .62, .36, () => box(k, .56, .05, .1, { b: .01 })); beam(k, [0, .36, 0], [0, .2, 0], .07, .07); for (const s of [1, -1]) beam(k, [s * .3, .44, -.1], [s * .06, .17, -.02], .045, .03)
  k.at(0, .6, .43, () => { box(k, .08, .07, .06, { b: .008 }); k.at(0, .0, .035, () => k.rod(.018, .1, { axis: 'z', m: 'main', n: 8 })); pipe(k, [[-.035, 0, .06], [-.045, -.05, .065], [-.03, -.095, .07], [.03, -.095, .07], [.045, -.05, .065], [.035, 0, .06]], .012, 'metal', 6) })
  for (const [x, a] of [[-.43, -1.28], [-.49, -1.36]]) k.at(x, .74, -.3, () => { k.lathe([[.014, 0], [.012, .3], [0, .3]], { m: 'main', n: 6 }); k.at(0, .28, 0, () => k.lathe([[.012, 0], [.02, .02], [.019, .09], [0, .1]], { m: 'rubber', n: 8 })) }, [a, 0, 0]); k.at(-.46, .735, -.28, () => box(k, .15, .07, .12, { b: .012 }))
}
/** What the layer of the Pheasant works with, at the left: the arm from the trunnion that keeps the sight level with its link, the bracket with the long straight telescope, two hand wheels, and his seat far back beside the breech. T, Y: the trunnions. */
export function layerPheasant(k, { T = .1, Y = 1.13 } = {}) {
  const x = .43
  // the arm and the link
  flank(k, .385, [[T - .05, Y - .05], [T + .06, Y - .05], [T + .1, Y + .2], [T + .06, Y + .26], [T, Y + .24]], .03, { b: .006 }); beam(k, [.415, Y + .22, T + .04], [x + .01, Y + .23, T - .42], .035, .045, { b: .006 }); k.at(.4, Y + .22, T + .05, () => k.rod(.03, .05, { axis: 'x', m: 'main', n: 12 }))
  // the toothed quadrant on the cradle, and the tall bracket on it that carries the telescope
  flank(k, .37, [[T - .1, Y + .02], [T - .2, Y + .12], [T - .62, Y + .14], [T - .68, Y + .02], [T - .6, Y - .16], [T - .3, Y - .2]], .03, { b: .006 }); rivets(k, [.387, Y + .08, T - .25], [.387, Y + .08, T - .58], 4, [1, 0, 0], .012)
  flank(k, x - .01, [[T - .32, Y + .1], [T - .36, Y + .35], [T - .42, Y + .39], [T - .58, Y + .38], [T - .64, Y + .3], [T - .6, Y + .1]], .035, { b: .006 }); k.at(x + .012, Y + .15, T - .48, () => k.lathe([[0, 0], [.05, 0], [.05, .03], [.036, .045], [.036, .07], [0, .075]], { axis: 'x', m: 'main', n: 16, hi: [1] }))
  for (const s of [1, -1]) k.at(x - .01 + s * .02, Y + .34, T - .48, () => k.lathe(s > 0 ? [[.026, 0], [0, .001]] : [[0, -.001], [.026, 0]], { axis: 'x', m: 'ink', n: 14 }))
  k.at(x + .05, Y + .3, T - .24, () => { k.lathe([[0, -.86], [.03, -.86], [.036, -.85], [.036, -.79], [.026, -.77], [.026, -.72], [.04, -.71], [.04, -.6], [.03, -.58], [.03, -.06], [.04, -.05], [.04, 0]], { axis: 'z', m: 'frame', n: 14, hi: [2, 7] }); k.at(0, 0, -.001, () => k.lathe([[.034, 0], [0, .003]], { axis: 'z', m: 'glass', n: 12 })); k.at(0, .0, -.866, () => k.lathe([[0, 0], [.024, 0]], { axis: 'z', m: 'ink', n: 10 })); for (const z of [-.2, -.5]) k.at(0, 0, z, () => box(k, .09, .1, .04, { b: .008 })); k.at(0, .05, -.66, () => box(k, .05, .05, .08, { m: 'frame', b: .008 })) })
  // the wheels: for the side and for the height
  put(k, [.52, .8, -.4], [.8, .1, -.6], () => spokes5(k, .125)); pipe(k, [[.49, .8, -.36], [.38, .78, -.2]], .024); put(k, [.55, .98, -.62], [1, .1, -.15], () => spokes5(k, .1)); pipe(k, [[.52, .98, -.61], [.38, .98, -.55]], .022); k.at(.4, .86, -.3, () => box(k, .1, .12, .2, { b: .014 }))
  // the seat on its two straps of steel
  k.at(.52, .66, -1.22, () => { k.lathe([[.0, 0], [.14, 0], [.165, .012], [.165, .034], [.14, .045], [0, .04]], { m: 'trim', n: 22, hi: [3] }) }, [0, 0, 0], [.85, 1, 1.15]); for (const z of [-1.1, -1.34]) beam(k, [.415, .5, z], [.47, .665, z], .035, .014, { b: 0, m: 'main' })
}

// 17/25-pounder, the "Pheasant", as it stood at Medenine in Tunisia on 11 March 1943: the very long smooth barrel with its square windows in a round nose and the bolted weight behind it, far too long for the low box trail of the 25-pounder under it; the breech hangs far back over the trail; the strip on top of the plain shield is folded back.
models['uk-gun-17pdr-pheasant'] = {
  family: 'uk-gun-17pdr', real: true, paint: SAND,
  build(rig) {
    const T = .1, Y = 1.13, up = .04, high = .11, tur = rig.node(null, [0, 0, 0]); let end = 0
    roll(rig, [[.89, 0, .46, .235]], wheel17, { steer: 99 }); rig.add('body', null, k => real(k, () => { trailPheasant(k, { foot: .012 }); saddlePheasant(k, { T, Y }) }))
    rig.add('turret', tur, k => real(k, () => { kitPheasant(k, shieldPheasant(k)); layerPheasant(k, { T, Y }); for (const s of [1, -1]) { strap(k, [s * .33, .72, .3], [s * .8, .66, .4], .05, .016); beam(k, [s * .345, .8, .05], [s * .4, 1.24, .18], .045, .03) } }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, T, () => k.at(0, high, 0, () => { k.at(0, -.045, 0, () => cradle25(k)); k.at(0, -.2, -.56, () => box(k, .22, .15, .24, { b: .012 })); k.moving('recoil', [0, 0, 0], () => { end = gunPheasant(k) }) }), [-up, 0, 0]))), c = Math.cos(up), s = Math.sin(up)
    rig.main = { ...g, mouth: [[0, (Y + high * c + end * s) * M, (T - high * s + end * c) * M]] }; return { tur }
  },
}
