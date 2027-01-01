// Free French soldiers with the British in the Western Desert, 1942: drill shirt and short trousers from British stores, but the French leather equipment of 1935, the MAS-36 and, in the Foreign Legion, the white kepi. The drill clothes are in uk-dress-desert.js.
// Slots: main the shirt, panel shorts and boots, trim pale socks and canvas, frame brown leather, wood and hair, metal steel, rubber the white of the kepi, glass brass, accent the skin.
import { lerp, unit } from '../../forms.js'
import { surf, soldier, face, dyed, ribbon, strap, lay, hang, around, cloth, patch, cm, CM, BELT } from './people.js'
import { slab, stock } from './uk-rifle-section.js'
import * as D from './uk-dress.js'
import * as T from './uk-dress-desert.js'
export const models = {}

const PI = Math.PI, TAU = PI * 2
/** A radius that changes around the head: a the front, b the sides, c the back. */
const egg = (a, b, c) => q => { const x = Math.cos(q); return Math.hypot(Math.sin(q) * b, x * (x > 0 ? a : c)) }

// ================================================================ the rifle
/**
 * The MAS-36, 102 cm long: a short butt with a deep belly, the slab-sided receiver bare between two pieces of wood, its bolt at the very back with a handle bent forward and a hollow ball, the sight right before the eye between two ears, one band, a bare muzzle with the tube of the bayonet under it. Trigger at z 0, bore at y 0.
 * bayonet: the spike is drawn out and fixed, 30 cm beyond the muzzle. strap: the slot of the leather sling on its left side, or null; sag: how far it hangs, back: how far behind the middle it hangs lowest.
 */
export const mas36 = { len: 102, butt: [0, -11.5, -33], finger: [-.3, -7, .6], grip: { at: [0, -6.4, -8.6], bar: [0, .72, .7], thick: 2 }, grip2: { at: [0, -1.4, 24], thick: 2.7 }, muzzle: 69, draw(k, { bayonet = false, strap: st = 'frame', wood = 'frame', sag = 10, back = .5 } = {}) {
  const m = 'metal', tube = (P, y = 0, slot = m, n = 10) => k.at(0, y, 0, () => k.lathe(P, { axis: 'z', n, m: slot })), box = (x, y, z, w, h, d, slot = m, b = .1, r) => k.at(x, y - h / 2, z, () => k.box(w, h, d, { m: slot, b }), r)
  // the butt with its wrist, then the two halves of the fore-end
  stock(k, [[-33, -6.2, -17.2, 1.9], [-31.6, -5.9, -17.5, 2.15], [-24, -4.6, -14.4, 2.2], [-17, -3.4, -11.4, 2.1], [-13.6, -2.9, -10.1, 2.0], [-12.2, -3.4, -9.8, 1.9], [-10, -4.1, -9.2, 1.8], [-7.6, -3.3, -7.7, 1.9], [-5, -1.7, -6.1, 2.1], [-2, -1.2, -5.7, 2.2], [2.5, -1.0, -5.6, 2.2]], wood)
  slab(k, [[-33.6, -6.4], [-32.9, -5.9], [-32.9, -17.3], [-33.6, -17]], 0, 3.9)
  stock(k, [[14.4, .3, -4.5, 2.35], [20, .3, -4.4, 2.5], [30, .2, -3.8, 2.4], [42, .1, -3.3, 2.2], [55, 0, -3.1, 2.0]], wood); stock(k, [[14.8, 1.9, -.2, 2.1], [30, 1.9, -.2, 2.1], [44, 1.8, -.2, 1.95], [55, 1.7, -.2, 1.8]], wood)
  // the receiver: a flat box with a raised panel on both sides, round above; the floor plate; the open slot over the bolt
  slab(k, [[2.3, .6], [14.6, .6], [14.6, -5.1], [13.6, -5.9], [3.2, -5.7], [2.3, -5]], 0, 4.5, m, .35); k.mirror(() => slab(k, [[4.2, -1.2], [13.2, -1.4], [13.2, -4.6], [4.2, -4.3]], 2.2, .5, m, .12))
  tube([[1.2, -5.6], [1.9, -5.4], [2.0, 14.6], [1.3, 14.8]], .1); slab(k, [[-4.6, .9], [3.6, .9], [3.6, -1.6], [-4.6, -1.6]], 0, 3.9, m, .3); box(-1.1, 2.15, 9, 1.9, 1.2, 8.6, 'ink'); tube([[0, 4.6], [.95, 4.6], [.95, 13.4], [0, 13.4]], .75, m, 8)
  // the bolt: its round end, the handle that goes down and forward, the hollow ball
  tube([[0, -7.4], [1.0, -7.3], [1.35, -6.8], [1.35, -5.4], [0, -5.2]], .2); k.tube([[-1.2, .5, -5.9], [-2.9, -.1, -5.5], [-3.5, -1.2, -3.8], [-3.9, -2.2, -1.9]], .55, { m, n: 6, step: 1 }); k.at(-4.1, -2.9, -.9, () => { k.lathe([[0, -1.25], [.9, -.9], [1.28, 0], [.95, .85], [.55, 1.15]], { axis: 'x', n: 9, m, soft: true }); k.lathe([[.6, 1.1], [0, 1.0]], { axis: 'x', n: 8, m: 'ink' }) }, [0, .35, 0])
  // the sight: a ramp, its slide with a knurled grip, two ears
  slab(k, [[-3.6, 2.0], [4.6, 2.0], [4.4, 2.7], [-1.6, 3.4], [-3.6, 3.4]], 0, 2.5, m, .12); k.mirror(() => slab(k, [[-3.7, 3], [-1.2, 3], [-1.5, 5.2], [-2.6, 5.5], [-3.6, 5]], 1.15, .5, m, .1)); box(0, 4.6, -2.7, 1.7, 1.5, .5); box(0, 3.7, .4, 3.3, 1.1, 1.7)
  // the trigger and its guard
  k.tube([[0, -5.7, 3.3], [0, -7.6, 3.2], [0, -8.5, 1.8], [0, -8.5, -.8], [0, -7.5, -2.3], [0, -6.1, -2.7]], .36, { m, n: 5, step: 1 }); k.tube([[0, -5.6, .2], [0, -6.9, 0], [0, -7.9, .8]], .34, { m, n: 5, step: 1 })
  // the band, the foot of the foresight with its two ears, the muzzle, the tube with the knurled catch
  stock(k, [[35.2, 2.1, -3.8, 2.5], [36.8, 2.1, -3.8, 2.5]], m); stock(k, [[54.8, 1.9, -3.5, 2.15], [57.4, 1.8, -3.5, 1.9], [58.2, 1.4, -3.3, 1.5]], m); k.mirror(() => slab(k, [[55.4, 1.6], [57.6, 1.6], [57.4, 4.4], [56.4, 4.9], [55.4, 4.2]], .85, .45, m, .1)); box(0, 3.7, 56.6, .45, 2, .7)
  tube([[0, 57], [.88, 57], [.84, 69], [.5, 69.1], [.45, 68], [0, 68]]); tube([[0, 57], [.95, 57], [.95, 60], [1.15, 60.1], [1.15, 62.6], [.95, 62.7], [.9, 65.6], [.6, 65.8], [0, 65.8]], -2.5)
  if (bayonet) { tube([[0, 65], [.72, 65], [.72, 68], [.42, 69]], -2.5); k.at(0, -2.5, 0, () => k.one(() => { for (const f of [0, 1]) k.loft([[68, .55], [74, .62], [92, .4], [99, .06]].map(([z, r]) => { const w = f ? .16 : r, h = f ? r : .16; return { y: z, p: [[-w, -h], [w, -h], [w, h], [-w, h]] } }), { m }) }), [PI / 2, 0, 0]) }
  // the ring and the bar of the sling are on the left side
  k.at(2.75, -.9, 36.6, () => { const R = Array.from({ length: 13 }, (_, i) => [.15, Math.sin(i / 12 * TAU) * 1.7 - 1.2, Math.cos(i / 12 * TAU) * 1.7]); k.tube(R, .24, { m, n: 4, step: 1 }) }); k.tube([[2.2, -7, -26.4], [2.9, -7.3, -26.4], [2.9, -12.3, -26.4], [2.2, -12.6, -26.4]], .3, { m, n: 5, step: 2 })
  if (st) {
    const N = 18, a = [3.05, -9.8, -26.2], b = [3.1, -3.6, 36.4], P = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, e = t < back ? t / back : (1 - t) / (1 - back), g = Math.sin(e * PI / 2) ** 1.25; return [lerp(a[0], b[0], t) + g * .8, lerp(a[1], b[1], t) - g * sag, lerp(a[2], b[2], t)] })
    ribbon(k, P.map((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(N, i + 1)]; return [p, unit([.55, (v[2] - u[2]) * .9, -(v[1] - u[1]) * .9])] }), 3.1, .35, { m: st, under: true })
  }
} }

// ================================================================ the kepi
/** The kepi, in centimetres in the frame of the head, after face(k): a stiff crown that leans a little forward, higher behind than in front, its flat top sunk below the rim; a flat peak of black leather, over it the strap between two small brass buttons. m: the cloth (the white cover of the Legion), peak: the slot of the leather, badge(k): drawn flat around 0 on the front. tilt: [back, turned, to his right]. */
export const kepi = (k, { m = 'rubber', peak = 'ink', brass = 'glass', badge = null, tilt = [0, 0, 0] } = {}) => cm(k, () => k.at(0, 16, 0, () => k.at(0, -16, 0, () => {
  const mid = -.9, low = egg(10.9, 9.0, 11.1), high = egg(9.5, 8.15, 9.3), y0 = q => 15.9 + Math.cos(q) * .9 - .25 * Math.sin(q) ** 2, y1 = q => 26.5 - Math.cos(q) * .55, lean = .9
  const wall = (q, t) => { const r = lerp(low(q), high(q), t) + .35 * Math.sin(t * PI); return [Math.sin(q) * r, lerp(y0(q), y1(q), t), mid + Math.cos(q) * r + lean * t] }
  const P = [...Array.from({ length: 7 }, (_, i) => [i / 6, 1, 0]), [1, .985, .28], [1, .945, .3], [1, .92, -.1], [1, .9, -.75], [1, .5, -.6], [1, 0, -.55]]
  surf(k, (p, q) => { const i = Math.min(P.length - 1, Math.round(p * (P.length - 1))), [t, e, up] = P[i], a = q * TAU, w = wall(a, t), c = [0, 26.5, mid + lean]; return [w[0] * e, w[1] + up, c[2] + (w[2] - c[2]) * e] }, { m, ps: P.length - 1, qs: 30, turn: true, id: 73 })
  surf(k, (p, q) => { const a = q * TAU, w = wall(a, p * .35), e = 1 - .03 - .03 * p; return [w[0] * e, w[1] + .02, mid + (w[2] - mid) * e] }, { m: 'ink', ps: 1, qs: 24 })
  // the seam of the cover at each side and behind, and the one below the top
  const line = (L, w = .1) => ribbon(k, L.map(([q, t]) => { const p = wall(q, t); return [p.map((x, i) => x + [Math.sin(q), 0, Math.cos(q)][i] * .03), [Math.sin(q), .05, Math.cos(q)]] }), w, .03, { m: 'trim', id: 73 }); for (const q of [PI / 2, -PI / 2, PI]) line([[q, .04], [q, .5], [q, .94]])
  // the peak: flat, wide, its corners rounded; it starts under the edge and falls a little
  const A = 1.12, edge = x => 5.3 * Math.max(0, 1 - Math.abs(x) ** 3.2) ** .5, on = (p, x, d) => { const a = x * A, w = wall(a, .03), r = p * edge(x), z = Math.cos(a * .55), s = Math.sin(a * .55); return [w[0] * .99 + s * r, w[1] + .25 - r * .2 - .5 * (1 - Math.cos(a)) + d, w[2] - .15 + z * r] }
  surf(k, (p, q) => on(p, 1 - q * 2, .2), { m: peak, ps: 3, qs: 18 }); surf(k, (p, q) => on(p, q * 2 - 1, -.12), { m: peak, ps: 3, qs: 18 }); surf(k, (p, q) => on(1, 1 - q * 2, .2 - p * .32), { m: peak, ps: 1, qs: 18 })
  // the strap above it
  ribbon(k, Array.from({ length: 15 }, (_, i) => { const a = lerp(-1.3, 1.3, i / 14), w = wall(a, .115), n = [Math.sin(a), .04, Math.cos(a)]; return [w.map((x, j) => x + n[j] * .06), n] }), 1.15, .28, { m: peak, id: 76 }); for (const s of [1, -1]) { const a = s * 1.32, w = wall(a, .115); k.at(...w, () => k.lathe([[.75, 0], [.75, .3], [.5, .65], [0, .75]], { axis: 'z', n: 9, m: brass }), [0, a, 0]) }
  if (badge) { const w = wall(0, .5); k.at(w[0], w[1], w[2] + .1, () => badge(k), [-.12, 0, 0]) }
}), tilt))

// ================================================================ the leather equipment of 1935
/** The brown belt, 4.5 cm wide, with a plain brass frame for a buckle. */
export const belt35 = (k, S, { m = 'frame', metal = 'glass', y = BELT, d = .4 } = {}) => {
  strap(k, S, [[y, 0], [y, PI], [y, TAU]], 4.6, { m, h: .5, d, seg: 9 }); lay(k, S, y, 0, () => { for (const s of [1, -1]) { k.at(s * 2.3, -2.9, .2, () => k.box(.7, 5.8, .6, { m: metal, b: .15 })); k.at(0, s * 2.6 - .3, .2, () => k.box(5.2, .65, .6, { m: metal, b: .15 })) } k.at(-.3, -.3, .5, () => k.box(4.4, .55, .5, { m: metal, b: .1 })) }, { off: d + .5 })
}
/** One pouch of the pair for the MAS-36: on one back of leather a wide box with two studs, which lies outward, and a narrow one with one stud next to the buckle. Draw it with belt(k, S): s 1 for the left, -1 for the right. at: how far from the buckle the narrow box begins, as a part of the way round. */
export const pouch35 = (k, S, s, { m = 'frame', metal = 'glass', at = .033, y = BELT, d = .8 } = {}) => {
  const box = (w, studs) => {
    k.at(0, -5.6, 2.1, () => k.box(w, 10.6, 4.2, { m, b: .9 })); const a = w / 2 + .15, P = [[-a, 5.4], [a, 5.4], [a, -1.2], [a - .5, -2.4], [a - 1.9, -3.1], [-a + 1.9, -3.1], [-a + .5, -2.4], [-a, -1.2]]
    D.flat(k, P, 4.1, .45, m, .12); k.at(0, 4.9, 2.2, () => k.box(w + .3, .75, 4.7, { m, b: .3 }))
    for (const x of studs) { D.flat(k, [[x - .85, -2.6], [x + .85, -2.6], [x + .75, -4.9], [x, -5.5], [x - .75, -4.9]], 4.05, .35, m, .05); k.at(x, -4.0, 4.4, () => k.lathe([[.55, 0], [.62, .4], [.4, .8], [0, .9]], { axis: 'z', n: 7, m: metal })); k.at(x, -1.9, 4.55, () => k.lathe([[.36, 0], [.3, .2], [0, .25]], { axis: 'z', n: 6, m: metal })) }
  }
  hang(k, S, y, around(S, y, s * (at + .04)), () => box(7, [0]), { off: d }); hang(k, S, y, around(S, y, s * (at + .04 + .124)), () => box(13.4, [-3.1, 3.1]), { off: d })
}
/** The braces, in the shape of a Y: a narrow strap from each pouch over the shoulder, joined behind on a ring of steel from which one strap goes down to the belt. */
export const braces35 = (k, S, { m = 'frame', metal = 'metal', x = .62, d = .5 } = {}) => {
  k.mirror(q => D.overShoulder(k, S, [[.22, x * .95], [.8, x * .96], [1.24, x * .97], [1.62, x * 1.1], [1.95, x * 1.35], { x: .62, z: .26 }, { x: .64, z: -.05 }, { x: .58, z: -.34 }, [1.86, 2.5], [1.5, 2.86], [1.16, PI - .05]], 2.9, { m, h: .4, d })); strap(k, S, [[1.12, PI], [.5, PI], [-.06, PI]], 2.9, { m, h: .4, d })
  lay(k, S, 1.14, PI, () => { k.lathe([[1.5, 0], [2.1, 0], [2.1, .5], [1.5, .5]], { axis: 'z', n: 12, m: metal }); k.lathe([[1.5, .1], [0, .1]], { axis: 'z', n: 10, m: 'ink' }) }, { off: d + .3 })
  k.mirror(() => lay(k, S, .34, x * .95, () => { k.box(3.8, 2.6, .5, { m: metal, b: .1 }); k.at(0, .6, .3, () => k.box(2.4, 1.4, .3, { m, b: 0 })) }, { off: d + .3 }))
}
/** The bag of 1935, 27 by 23 cm: strong canvas with its edges bound in leather, two pockets in front side by side, a large lid held by two leather straps. Hang it on the back or at the hip: its upper edge lies at 0. */
export const musette35 = (k, { m = 'trim', leather = 'frame', steel = 'metal', w = 27, h = 23 } = {}) => {
  const a = w / 2; k.at(0, -h, 3.4, () => k.box(w, h, 6.8, { m, b: 1 })); for (const s of [1, -1]) k.at(s * 6.4, -h + .6, 7.6, () => k.box(11.6, 13.5, 3, { m, b: .8 })); k.at(0, -12.6, 7.4, () => k.box(1.7, 2.6, 1.2, { m: leather, b: .2 }))
  const P = e => [[-a - .2 + e, .6], [a + .2 - e, .6], [a + .2 - e, -8.4 + e], [a - 1.2 - e * .6, -10.4 + e], [a - 3.4, -11 + e], [-a + 3.4, -11 + e], [-a + 1.2 + e * .6, -10.4 + e], [-a - .2 + e, -8.4 + e]]; D.flat(k, P(0), 8.9, .5, leather, .1); D.flat(k, P(.7), 9.1, .5, m, .1); k.at(0, -.6, 4.4, () => k.box(w + .4, 1.5, 9.6, { m, b: .5 }))
  for (const s of [1, -1]) { D.flat(k, [[s * 6.4 - 1.1, -8.6], [s * 6.4 + 1.1, -8.6], [s * 6.4 + 1.0, -16], [s * 6.4, -17], [s * 6.4 - 1.0, -16]], 9.3, .4, leather, .05); k.at(s * 6.4, -14.2, 9.7, () => { k.box(3.2, 2.7, .5, { m: steel, b: .1 }); k.at(0, .7, .3, () => k.box(1.8, 1.4, .35, { m: leather, b: 0 })) }) }
}
/** A piece of printed tent cloth, rolled up and tied with two cords: w long, r thick. Pale ground with two kinds of blots. Lies across, its middle at 0. */
export const clothRoll = (k, { m = 'trim', blots = ['frame', 'glass'], cord = 'ink', w = 30, r = 5.4 } = {}) => k.at(-w / 2, 0, 0, () => {
  const S = cloth(k, [[0, 0, .6, .6, .6], [.3, 0, r * .8, r * .78, r * .8], [2, 0, r, r * .96, r], [w * .25, .2, r * .9, r * .88, r * .9], [w * .5, 0, r * 1.06, r * 1.02, r * 1.04], [w * .75, .2, r * .9, r * .88, r * .9], [w - 2, 0, r, r * .96, r], [w - .3, 0, r * .8, r * .78, r * .8], [w, 0, .6, .6, .6]], { m, n: 16, seg: 1, id: 88 })
  const B = Array.from({ length: 15 }, (_, i) => [.09 + .82 * ((i * .618 + .1) % 1), i * 2.1 - .4, .78 + .24 * Math.sin(i * 2.7)]); B.forEach(([t, v, e], i) => patch(k, S, Array.from({ length: 11 }, (_, j) => { const a = j / 11 * TAU, g = e * (.86 + .2 * Math.sin(j * 1.9 + i * 1.7)); return [-t * w + Math.sin(a) * g * 3.9, v + Math.cos(a) * g * .62] }), blots[i % blots.length], { size: 3, d: .05, id: 88 }))
  for (const t of [.25, .75]) k.at(0, -t * w, 0, () => k.lathe([[r * .92, -.35], [r * .97, 0], [r * .92, .35]], { n: 14, m: cord }))
}, [0, 0, PI / 2])
/** The large water bottle for two litres, in its cover of cloth: a flat oval body with two necks, a wide one and a narrow one, both with corks. Its middle hangs at 0. */
export const bottle2l = (k, { m = 'trim', steel = 'metal', cork = 'frame', web = 'frame' } = {}) => k.at(0, 0, 5, () => {
  const R = [[-10.5, .55], [-9.6, .8], [-6, .97], [0, 1], [5, .96], [8.4, .74], [9.6, .45], [9.9, .2]]; k.loft(R.map(([y, e]) => ({ y, p: Array.from({ length: 14 }, (_, i) => { const a = -i / 14 * TAU, c = Math.cos(a); return [Math.sin(a) * 8.8 * e, c * (c > 0 ? 4.8 : 3.6) * (.35 + .65 * e)] }) })), { m, soft: true })
  for (const [x, r, h] of [[-3.4, 1.5, 3.4], [3.6, .95, 3.0]]) k.at(x, 8.2, 0, () => { k.lathe([[r, 0], [r, h], [r + .25, h + .1], [r + .25, h + .6], [r * .7, h + .7]], { n: 9, m: steel }); k.lathe([[r * .72, h + .5], [r * .8, h + 2], [0, h + 2.1]], { n: 8, m: cork }) }); for (const y of [-6, 4.6]) k.at(0, y, .2, () => k.loft([-1.1, 1.1].map(q => ({ y: q, p: Array.from({ length: 14 }, (_, i) => { const a = -i / 14 * TAU, c = Math.cos(a); return [Math.sin(a) * 8.95, c * (c > 0 ? 5 : 3.8)] }) })), { m: web, soft: true }))
})

/** A thick pale sock, turned down in a loose roll above the ankle boot. For shorts({ hose: null, wear: looseSock() }). light: in the lighter tone of its slot, y: where it begins on the shin. */
export const looseSock = ({ m = 'trim', light = true, y = 1.52 } = {}) => (k, b) => dyed(k, { glow: [m, light] }, () => {
  cloth(k, [[y + .2, .0, .25, .28, .3, 2], [b - .34, .01, .265, .295, .3, 2], [b - .12, .02, .285, .32, .31, 2], [b + .02, .02, .26, .3, .28, 2]], { m: 'glow', n: 18, seg: 1, id: 75, open: true, folds: [[-b + .3, .3, 1.5, .05, .03, .06, .7], [-b + .18, PI, 1.5, -.05, .035, .06, .7]] })
  cloth(k, [[y - .012, .0, .262, .28, .31, 2], [y, .0, .3, .318, .352, 2], [y + .22, .0, .318, .338, .362, 2], [y + .44, .0, .31, .336, .348, 2], [y + .46, .0, .27, .29, .305, 2]], { m: 'glow', n: 18, seg: 1, id: 74, open: true })
})

// ================================================================ the legionnaire
// A legionnaire of the 13th Half-Brigade of the Foreign Legion who rushes a strong point in the Western Desert, 12 June 1942, just after Bir Hakeim: bent low he runs with the MAS-36 in his right hand, its spike fixed. White kepi, drill shirt with half sleeves open at the neck, short shorts, loose pale socks over sand-coloured ankle boots, the leather belt with the two pouches and the braces, on his back the canvas bag with a rolled tent cloth, the bottle for two litres at the right hip.
const RUSH = { hip: [.54, 4.3], foot: [.6, 1.95, -2.65], waist: 5.14, bow: .85, chest: .1 }
models['fr-inf-rifleman-mas36'] = {
  family: 'fr-free-french', real: true,
  paint: { main: '#b5a47c', panel: '#b39a68', trim: '#a5976d', frame: '#63402a', metal: '#3a3c3d', rubber: '#ece8dc', glow: '#ffffff', accent: '#bf8660', ink: '#171310', glass: '#b38f46' },
  build: (rig, u) => soldier(rig, u, {
    pose: { free: true, place: [-1.33, -2.04, 1.4], rot: [.04, .05, .03], right: [-.95, .13, -.28] }, bones: RUSH, look: .05,
    gun: { ...mas36, trigger: false, grip: { at: [0, -1.5, 21], bar: [-.07, .14, .99], back: [-.93, -.35, 0], thick: 2.7, fixed: true } }, gunOptions: { bayonet: true, sag: 13, back: .35 },
    left: { at: [1.62, -1.55, .45], rot: [0, 0, 0], draw: () => {}, grip: { at: [0, 0, 0], bar: [.1, .05, .99], back: [.97, -.15, -.1], thick: 1.6, pole: [.64, .5, -.58], fixed: true }, swing: .05 },
    coat: T.drillShirt({ sleeves: 'half', to: 1.5, bent: true }), legs: T.shorts({ long: 1.66, wide: .07, hose: null, wear: looseSock(), boots: { m: 'panel', cap: false } }),
    head(k) { face(k, { who: 'c', beard: .6, tired: .5, hair: 'frame', look: .05 }); kepi(k) },
    belt(k, S) { belt35(k, S); for (const s of [1, -1]) pouch35(k, S, s); hang(k, S, BELT - .6, around(S, BELT, -.31), () => bottle2l(k), { off: 1.2 }); ribbon(k, [0, .25, .5, .75, 1, 1.2].map(a => { const n = [0, Math.sin(a), -Math.cos(a)]; return [[0, -.1 + n[1] * .6, n[2] * .63], n] }), 2.9 * CM, .4 * CM, { m: 'frame' }) },
    chest(k, S) {
      braces35(k, S); const at = p => D.toChest({ place: p, rot: [0, 0, 0] }, RUSH, [0, 0, 0])
      D.overShoulder(k, S, [{ at: at([-1.12, -.1, -.3]), n: [-1, 0, .1] }, { at: at([-1.13, .2, .1]), n: [-1, .1, .3] }, [.42, -1.0], [.95, -.5], [1.45, .1], [1.8, .62], { x: .48, z: .28 }, { x: .5, z: -.05 }, { x: .46, z: -.34 }, [1.84, 2.6], [1.3, 3.25], [.72, 3.85], [.3, 4.2], { at: at([-.95, .25, -.62]), n: [-.6, .2, -.8] }, { at: at([-1.0, -.1, -.72]), n: [-.8, 0, -.6] }], 2, { m: 'frame', h: .35, d: 1, under: true })
    },
    back: (k, S) => { hang(k, S, 1.72, PI, () => musette35(k), { off: 1 }); hang(k, S, 1.96, PI, () => k.at(0, 0, 5.2, () => clothRoll(k)), { off: .6 }) },
  }),
}
