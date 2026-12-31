// The British 17-pounder, ready to fire: trails open, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { inset } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { prism } from './armour.js'
import { M, beam, box, brick, gunTube, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'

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
