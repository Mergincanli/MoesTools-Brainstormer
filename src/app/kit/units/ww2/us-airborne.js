// US airborne troops. Also the M1A1 carbine with its folding stock, for whoever carries it. Their jump suit, boots and gear are in us-dress.js.
import { SLOTS } from '../../shape.js'
import { Vector3 } from 'three'
import { BELT, button, CM, around, cloth, cm, coats, hang, pen, ribbon, skirt, soldier, surf, trousers, trunk } from './people.js'
import { form, hide } from '../../beasts.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { allAmerican, canteen, carbinePouch, darken, elbow, fieldBag, fieldFace, firstAid, flat, foldCollar, helmetM1, holster, jumpBoots, jumpJacket, jumpTrousers, mk2, openCollar, padded, pistolBelt, pistolPouch, ropeCoil, shirtNeck, shovel1910, sleeveFlag, softPocket, suspenders, tieTape, trenchKnife } from './us-dress.js'

export const models = {}
const PI = Math.PI
export { fieldBag, jumpJacket, jumpTrousers, ropeCoil, sleeveFlag }

/** The M1A1 carbine: a wooden pistol grip, a stock of steel wire with a leather pad for the cheek that folds to the side, a small straight magazine, one hand guard and a short bare barrel. fold: the stock lies folded along its left side, as for a man who has only one hand free. */
export const m1a1 = { len: 90, butt: [0, -8.4, -35], grip: { at: [0, -8, -7.4], bar: [0, .92, .39], thick: 1.9 }, grip2: { at: [0, -1.2, 23], thick: 2.3 }, muzzle: 56, draw(k, { strap: st = 'trim', fold = false } = {}) {
  const wood = rows => hide(k, form(rows.map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 2.8])), { m: 'frame', n: 10, seg: 1 }), turn = (prof, slot = 'metal', n = 9) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = 'metal') => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: .15 }))
  wood([[-9.4, -1.4, -5.4, 1.7], [-5, -1.4, -5.6, 2.1], [2, -.9, -4.8, 2.2], [14, .2, -4, 2.25], [24, .3, -3.7, 2.15], [34, .3, -3.3, 1.9]]); fin(k, [[-9.6, -3.4], [-4.6, -4.6], [-7.2, -14.6], [-11.6, -14.4], [-10.6, -9]], 3.4, { m: 'frame', b: .8 })
  // the stock is one frame of wire: a rod from the action, one from the foot of the grip, the pad of leather on both, the plate behind
  const stock = () => { const rod = P => k.tube(P.map(([y, z]) => [0, y, z]), .68, { m: 'metal', n: 6, step: 1 }); rod([[-1.6, -8], [-2.9, -13], [-3.4, -18]]); rod([[-3.6, -25], [-4, -30], [-4.6, -35]]); rod([[-14.4, -8.6], [-15.2, -11], [-13.4, -15], [-7.6, -19]]); rod([[-7, -24], [-12, -27.4], [-13.4, -31], [-14, -35]]); fin(k, [[-35.8, -2.8], [-34.2, -3], [-34.6, -9], [-34.2, -15.2], [-35.8, -15.4], [-36.4, -9]], 3.4, { m: 'metal', b: .3 }); fin(k, [[-25.6, -2.2], [-15.4, -1.6], [-15, -5.4], [-18, -8.6], [-25.2, -8]], 1.9, { m: 'ink', b: .5 }); box(0, -14.6, -9, 2.2, 1.2, 3) }; if (fold) k.at(3.2, 0, -15, stock, [0, PI, 0]); else stock()
  fin(k, [[-6, -1.4], [-4.6, .9], [0, 1.7], [13.4, 1.8], [13.4, -.8], [-5, -2]], 3.1, { m: 'metal', b: .4 }); box(0, 2.6, -2.4, 2.4, 1.8, 2.2); box(-2.4, -.3, 13, .9, 1.2, 14); box(-.4, 1.8, 7, 2, .4, 7, 'ink')
  wood([[13.4, 2, -.6, 1.95], [24, 1.95, -.8, 1.95], [33.4, 1.85, -1, 1.85]]); turn([[2, 33.4], [2.4, 33.6], [2.4, 36], [1.4, 36.6]]); turn([[1, 33], [1, 56], [.5, 56], [.5, 55], [0, 55]]); box(0, 1.8, 53.4, .9, 2.6, 2.2); k.tube([[0, -4.6, -3.6], [0, -7.6, -2.4], [0, -7.8, 2], [0, -4.4, 4]], .42, { m: 'metal', n: 5, step: 1 }); k.tube([[0, -4.4, 0], [0, -6.6, .6]], .4, { m: 'metal', n: 5, step: 1 })
  fin(k, [[6.4, -3.8], [10.8, -3.8], [10.8, -13.8], [6.4, -13.8]], 2.4, { m: 'metal', b: .3 }); k.tube([[1.6, -.2, 34.4], [3, -.6, 34.4], [3, -2.8, 34.4], [1.6, -2.4, 34.4]], .32, { m: 'metal', n: 4, step: 1 }); if (st) ribbon(k, Array.from({ length: 12 }, (_, i) => { const t = i / 11, f = 4 * t * (1 - t); return [[lerp(.8, 2.8, t) + .6 * f, lerp(-15.4, -1.8, t) - 9.5 * f, lerp(-9.4, 34.2, t)], [1, .25, 0]] }), 2.4, .3, { m: st, under: true })
} }

// A private of the 82nd Airborne Division near Sainte-Mere-Eglise, June 1944, on the way through an orchard: the jump suit of 1942 with canvas sewn on elbows, knees and pockets, tapes around the thighs, tall laced brown boots, a knife on the calf. The helmet under a net, its straps loose at the cheeks with the cup on the chin, the badge on his left sleeve and the flag of the landing on the right one, web suspenders, field bag on the back, a coil of rope, a short shovel. The small carbine with its stock of wire.
models['us-inf-paratrooper-carbine'] = {
  family: 'us-airborne', real: true,
  paint: { main: '#aa9b74', panel: '#b51f2b', trim: '#8c875c', frame: '#6b3c28', metal: '#40464d', rubber: '#535639', glow: '#d9d4c4', accent: '#d9a581', ink: '#15120f', glass: '#1f449f' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.83, 1.44, .64], rot: [.09, .36, .14], right: [-.87, -.49, .02], left: [.72, -.69, -.05], palm: [-.83, -.38, .41], palm2: [-.52, -.85, .07] }, bones: { foot: [.8, 1.15, -.95], waist: 5.7, hip: [.55, 4.8], bow: .16, headZ: .5 }, look: -.06,
    gun: { ...m1a1, grip: { ...m1a1.grip, bar: [-.22, .9, .38] }, grip2: { ...m1a1.grip2, bar: [.2, -.04, .98] } }, coat: jumpJacket({ dark: 'rubber', shirt: 'rubber', patchOn: allAmerican, flagOn: sleeveFlag }), legs: jumpTrousers({ dark: 'rubber', knife: trenchKnife }),
    head(k) { fieldFace(k, { who: 'c', stubble: .5 }); helmetM1(k, { net: 'trim', strap: 'para', mesh: 12 }) },
    belt(k, S) {
      pistolBelt(k, S); for (const at of [.09, .17]) carbinePouch(k, S, { at }); firstAid(k, S, { at: -.09, off: 2.4 }); canteen(k, S, { at: -.36 })
      hang(k, S, BELT - .06, around(S, BELT, -.24), () => ropeCoil(k), { off: 1.6 }); hang(k, S, BELT - .2, around(S, BELT, .36), () => shovel1910(k), { off: 3.2 })
    },
    chest(k, S) { suspenders(k, S); hang(k, S, 1.86, .8, () => k.at(0, -4, 4, () => mk2(k)), { off: 1.2 }) },
    back: (k, S) => hang(k, S, 1.6, PI, () => fieldBag(k), { off: 1.6 }),
  }),
}

// ================================================================ what a pathfinder has
/** A smooth field of lumps in space, about -1 to 1. size: how far apart they are. */
const lumps = (size, seed) => { const q = 2 * PI / size, c = [1, 2, 3, 4, 5, 6].map(i => Math.sin(seed * 12.9 + i * 78.2) * PI); return (x, y, z) => (Math.sin(x * q + c[0] + 1.3 * Math.sin(y * q * .6 + c[1])) + Math.sin(y * q * .72 + c[2] + 1.2 * Math.sin(z * q * .8 + c[3])) + Math.sin(z * q * .9 + c[4] + 1.1 * Math.sin(x * q * .7 + c[5]))) / 2.4 }
/**
 * Paint sprayed or dabbed on by hand: everything of the slot m that fn draws gets round blotches that run over cloth, pockets, flaps and seams alike, without a line around them; around each the cloth gets slowly darker, as spray does. tones: [slot, how much] from the edge of a blotch to its middle (higher numbers: smaller).
 * size: how far the blotches lie apart (1 is 18 cm), seed: another pattern, so that two sleeves differ. soft: how wide the darker rim is, 0 for none. small: triangles with shorter sides than this are not cut at the edge of the paint, wide: larger ones are first cut in two. field(x, y, z): instead of the blotches, a value for each place in the frame of now; deep: how much darker than the light makes it the paint itself is.
 */
export function sprayed(k, fn, { m = 'main', tones = [['rubber', .36]], size = 1.45, seed = 1, soft = .5, rim = .62, small = .11, wide = .62, field, deep = 0 } = {}) {
  const own = Object.hasOwn(k, 'tri'), was = k.tri, from = SLOTS.indexOf(m), to = tones.map(([q, t]) => [SLOTS.indexOf(q), t]), F = lumps(size, seed), G = lumps(size * .46, seed + 7), v = new Vector3(), home = k.m.clone().invert(), mix = (a, b, t) => a && a.map((x, i) => lerp(x, b[i], t)), far = (a, b) => Math.hypot(a.q[0] - b.q[0], a.q[1] - b.q[1], a.q[2] - b.q[2])
  k.tri = function (a, b, c, n, ink, hi) {
    if (this.s !== from) return was.call(this, a, b, c, n, ink, hi)
    const N = Array.isArray(n?.[0]) ? n : [n, n, n], K = Array.isArray(ink?.[0]) ? ink : [ink, ink, ink], spot = (p, n1, k1) => { const q = v.set(...p).applyMatrix4(this.m).applyMatrix4(home).toArray(); return { p, n: n1, k: k1, q, f: field ? field(...q) : F(q[0], q[1] * .8, q[2]) + .16 * G(...q) } }, on = (x, y, e) => spot(mix(x.p, y.p, e), mix(x.n, y.n, e), mix(x.k, y.k, e))
    const send = (T, slot) => {
      this.s = slot; const L = this.sub.n, at = L.length; was.call(this, T[0].p, T[1].p, T[2].p, T[0].n && T.map(x => x.n), T[0].k && T.map(x => x.k), hi); this.s = from
      if (slot === from && soft && L.length - at === 9) (this.flip ? [0, 2, 1] : [0, 1, 2]).forEach((j, i) => { const g = Math.min(1, Math.max(0, 1 - (to[0][1] - T[j].f) / soft)); if (g) darken(L, at + i * 3, rim * g * g) }); else if (slot !== from && deep) for (let i = at; i < L.length; i += 3) darken(L, i, deep)
    }
    // where the edge of the paint crosses the line between x and y
    const edge = (x, y, t) => { let a = 0, b = 1, m = null; const up = y.f > t; for (let i = 0; i < 5; i++) { const e = (a + b) / 2; m = on(x, y, e); if (m.f > t === up) b = e; else a = e } return m }
    const go = (T, l) => {
      if (l === to.length) return send(T, to[l - 1][0]); const t = to[l][1], over = T.map(x => x.f > t), sum = over.filter(Boolean).length, E = [far(T[0], T[1]), far(T[1], T[2]), far(T[2], T[0])], long = Math.max(...E)
      if (long > wide && T.some(x => x.f > t - .25) && T.some(x => x.f < t + .25)) { const i = E.indexOf(long), [x, y, z] = [T[i], T[(i + 1) % 3], T[(i + 2) % 3]], h = on(x, y, .5); go([x, h, z], l); go([h, y, z], l); return }
      if (!sum || sum === 3 || long < small) { if (sum > 1) go(T, l + 1); else send(T, l ? to[l - 1][0] : from); return }
      // one corner lies on one side, two on the other: the edge between them gets a place in its middle, so that it runs round
      const i = over.indexOf(sum === 1), [x, y, z] = [T[i], T[(i + 1) % 3], T[(i + 2) % 3]], A = edge(x, y, t), B = edge(x, z, t); if (long < .4) { const two = [[x, A, B]], one = [[A, y, z], [A, z, B]], above = q => q.map(c => ({ ...c, f: Math.max(c.f, t + 1e-6) })); for (const q of two) if (sum === 1) go(above(q), l + 1); else send(q, l ? to[l - 1][0] : from); for (const q of one) if (sum === 2) go(above(q), l + 1); else send(q, l ? to[l - 1][0] : from); return }
      const far1 = on(y, z, .5), M = far1.f > t !== x.f > t ? edge(x, far1, t) : on(A, B, .5), lone = [[x, A, M], [x, M, B]], rest = [[M, A, y], [M, y, z], [M, z, B]], low = l ? to[l - 1][0] : from
      for (const q of lone) if (sum === 1) go(q.map(c => c === x ? c : { ...c, f: Math.max(c.f, t + 1e-6) }), l + 1); else send(q, low); for (const q of rest) if (sum === 2) go(q.map(c => ({ ...c, f: Math.max(c.f, t + 1e-6) })), l + 1); else send(q, low)
    }
    go([a, b, c].map((p, i) => spot(p, N[i], K[i])), 0)
  }
  try { return fn() } finally { if (own) k.tri = was; else delete k.tri }
}
/** Leaves out the triangles of fn that lie wholly above the height y in the frame of now: the top of trousers that a long skirt always hides. */
const below = (k, y, fn) => { const own = Object.hasOwn(k, 'tri'), was = k.tri, v = new Vector3(), home = k.m.clone().invert(), high = function (p) { return v.set(...p).applyMatrix4(this.m).applyMatrix4(home).y > y }; k.tri = function (a, b, c, ...x) { if (high.call(this, a) && high.call(this, b) && high.call(this, c)) return; return was.call(this, a, b, c, ...x) }; try { return fn() } finally { if (own) k.tri = was; else delete k.tri } }
/** Trousers below a long jacket: their seat and the top of the thighs, which nobody sees, are left out. seat, thigh: how high they still go. */
export const underSkirt = (L, { seat = -.84, thigh = -.12 } = {}) => ({ ...L, seat: k => below(k, seat, () => L.seat(k)), thigh: (k, a, s) => below(k, thigh, () => L.thigh(k, a, s)) })
/** A coat or trousers for soldier() with that paint on every part of them. */
export const paintedSuit = (C, o = {}) => Object.fromEntries(Object.entries(C).map(([part, fn], i) => [part, typeof fn === 'function' && part !== 'boot' ? (k, a, s, ...x) => sprayed(k, () => fn(k, a, s, ...x), { ...o, seed: (o.seed ?? 1) + i * 3 + (s < 0 ? 1.7 : 0) }) : fn]))
/** The strokes of burnt cork on a face, in the centimetres of the head: from, to (x to his left, y up, the eyes at 13, the mouth at 6), how wide. */
const CORK = [[-5.6, 16.4, 4.8, 17.4, 1.7], [.3, 15.4, -.2, 10.4, 1.05], [3.9, 10.8, 7.2, 6.6, 1.55], [-3.6, 9.4, -7.4, 10.2, 1.7], [-7.0, 6.2, -5.4, 2.6, 1.0], [5.6, 3.4, 3.4, 1.8, .9]]
/** A face that is rubbed with burnt cork: draw() draws it; over forehead, nose, cheeks and jaw run uneven smears, nearly black, that thin out into the skin; the eyes, the lips and the ears stay free. In the frame of the head. m: a dark slot for their middle. */
export const blackened = (k, draw, { seed = 5, m = 'rubber', strokes = CORK } = {}) => {
  const F = lumps(5, seed), G = lumps(1.8, seed + 3), ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const field = (...p) => { const [x, y, z] = p.map(q => q / CM); let d = 0; for (const [a, b, c, e, w] of strokes) { const t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.max(d, 1.25 - Math.hypot(x - lerp(a, c, t), y - lerp(b, e, t)) / w * .8) } const eye = ease(2, 1, Math.hypot((Math.abs(x) - 3.2) / 2.1, (y - 13.2) / 1.1)), lips = ease(1.7, .9, Math.hypot(x / 2.5, (y - 6.3) / .8)); return (d + .22 * F(x, y, z) + .2 * G(x, y, z)) * (1 - eye) * (1 - lips) * ease(-1, 2.5, z) }
  sprayed(k, draw, { m: 'accent', tones: [[m, .62]], field, soft: .6, rim: 1.5, deep: 1.5, small: .07 })
}
/**
 * The hand signal lamp of the airborne pathfinders (SE-11, 43 cm long): a green tube for the batteries, a wider head with the lens, a grip like that of a pistol with a trigger, a box below, two small posts to aim it, the coloured disc for the lens folded down. In centimetres, the grip at the middle of the hand, the light goes to +Z.
 * m: its paint, lit: the lens, filter: the disc of red glass.
 */
export const signalLamp = (k, { m = 'rubber', lit = 'glow', filter = 'glass', steel = 'metal' } = {}) => k.at(0, 6.4, 0, () => {
  const turn = (prof, slot = m, n = 9) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m, b = .25) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }))
  turn([[0, -5.2], [1.8, -5.2], [2.15, -4.8], [2.15, 2.4], [1.95, 2.6], [1.95, 27], [2.4, 27.6], [3.3, 29.2], [3.5, 30.6], [3.5, 32.4], [3.0, 32.8], [3.0, 38], [2.7, 38], [2.7, 36.6]]); turn([[2.7, 36.8], [1.6, 37.5], [0, 37.7]], lit)
  fin(k, [[-2.4, -1.4], [2.2, -1.4], [1.6, -10.4], [-2.6, -10.4]], 2.4, { m, b: .5 }); box(0, -2.5, 4.6, 2, 1.8, 6.6); k.tube([[0, -3, 4.2], [0, -4.8, 4.8], [0, -6, 6]], .45, { m, n: 5, step: 1 }); box(0, -2.3, 14.4, 2.4, .8, 5); box(0, -4.2, 24.6, 3.4, 4.8, 5); for (const x of [-.8, .8]) box(x, -7, 24.6, .8, 1, .8, steel)
  for (const z of [3.8, 25]) { box(0, 2.2, z, 1.6, .7, 2.6, steel, .1); box(0, 3.4, z, .5, 2.2, .6, steel, .05) }
  // the disc in its ring hangs from its hinge below the lens
  box(0, -3.4, 37.2, 1.4, .9, 1); k.at(0, -7.4, 37.4, () => { turn([[2.9, -.4], [3.3, -.4], [3.3, .4], [2.9, .4]], m, 12); turn([[2.95, .1], [0, .2]], filter); k.at(0, 0, 0, () => turn([[2.95, .1], [0, .2]], filter), [0, PI, 0]) }, [.16, 0, 0])
})
/** The folded tripod of that lamp: three thin green legs with points of steel, held together by a strap, its head with the screw above. l: how long. */
export const lampTripod = (k, { m = 'rubber', steel = 'metal', band = 'trim', l = 41 } = {}) => {
  k.lathe([[0, 3.6], [.6, 3.6], [.6, 1.6], [1.6, 1.4], [1.9, .6], [1.9, -.6], [1.4, -1], [0, -1]].reverse(), { n: 10, m: steel }); for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI + .4, x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05; k.at(x, 0, z, () => { k.lathe([[.62, -l], [.85, -.8]], { n: 6, m }); k.lathe([[0, -l - 2], [.62, -l]], { n: 5, m: steel }) }) }
  for (const y of [-l * .3, -l * .72]) k.lathe([[2.0, y - 1.1], [2.15, y - 1], [2.15, y + 1], [2.0, y + 1.1]], { n: 12, m: band })
}
/** The sleeve of treated paper that shows gas by its colour: a limp flat bag without ends, front and back sheet sewn together. It lies on the outer side of the upper arm, its upper edge slants down to the armpit, a tape runs from its highest point to the strap on the shoulder, below it ends above the elbow. S is the upper arm. m: its pale brown. */
export const gasBrassard = (k, S, { m = 'trim', y1 = -.02, y0 = -.98 } = {}) => {
  const out = v => (1 - Math.sin(v)) / 2, near = v => Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(v + PI / 2), Math.cos(v + PI / 2))) / 1.9)
  const at = (p, q, e = 0) => { const v = q * 2 * PI, y = lerp(y1 - .36 * (1 - out(v)) ** 1.3, y0 + .03 * Math.sin(v * 2 + .6), p), u = S.to(y), n = S.normal(u, v), fall = .022 + .035 * p * out(v) + .02 * p * Math.sin(v * 3 + 1.2) + .012 * Math.sin(v * 5 + p * 6); return S(u, v).map((x, i) => x + n[i] * (fall + e)) }
  surf(k, (p, q) => at(p, q), { m, ps: [0, .06, .3, .55, .8, 1], qs: 22, id: 56 }); for (const p of [0, 1]) surf(k, (r, q) => at(p, q, -.03 * r), { m, ps: 1, qs: 22, id: 56, turn: p === 0 }); surf(k, (p, q) => at(1 - .12 * p, q, -.03), { m: 'ink', ps: 1, qs: 18 })
  // the seam where both sheets meet, the tape to the shoulder
  for (const v of [-.35, -PI + .35]) pen(k, Object.assign((u, w) => S(u, w), S, { out: (u, w) => at(Math.min(1, Math.max(0, (S.y(u) - y1) / (y0 - y1))), ((w / 2 / PI) % 1 + 1) % 1, .004) }), [[-.3, v], [-.6, v], [y0 + .02, v]], .014, { even: true })
  ribbon(k, [[y1 - .08, .035], [y1 + .04, .035], [y1 + .16, .03]].map(([y, d]) => { const u = S.to(y), n = S.normal(u, -PI / 2); return [S(u, -PI / 2).map((x, i) => x + n[i] * d), n] }), .11, .02, { m })
}

// A lightman of the pathfinder team of the 2nd Battalion, 505th Parachute Infantry, 82nd Airborne Division, on a field near Sainte-Mere-Eglise in the first hour of 6 June 1944: he gives the letter of the drop zone to the planes that come in. The jump suit of 1942 painted over by hand with dark green and black, the face blackened, the bare helmet with the cup on the chin, a pale gas sleeve on the right arm, no badges.
// His left hand holds up the signal lamp with its light on, the small carbine waits under his right arm; the folded tripod of the lamp is strapped to the bag on his back.
models['us-inf-pathfinder'] = {
  family: 'us-airborne', real: true,
  paint: { main: '#a99162', panel: '#7b7049', trim: '#aca27c', frame: '#6b3c28', metal: '#40464d', rubber: '#4a4d39', glow: '#ffdf9a', accent: '#d09a77', ink: '#15120f', glass: '#8a2f22' },
  build: (rig, u) => soldier(rig, u, {
    pose: { free: true, place: [-1.35, -.1, 1.3], rot: [.2, .1, 0], right: [-.5, -.3, -1], palm: [-1, .05, 0] }, bones: { foot: [.72, .95, -.8], waist: 5.95, bow: -.02 }, look: .12,
    gun: m1a1, gunOptions: { fold: true }, coat: paintedSuit(jumpJacket({ dark: null, shirt: 'panel', flagOn: gasBrassard, plain: true })), legs: underSkirt(paintedSuit(jumpTrousers({ dark: null, knife: trenchKnife }), { seed: 20 })),
    left: { at: [1.6, 2.2, 1.9], rot: [-.6, .02, 0], grip: { at: [0, 0, 0], bar: [0, 1, -.15], pole: [.2, -1, -.2] }, draw: k => cm(k, () => signalLamp(k)) },
    head: k => k.at(0, 0, 0, () => { blackened(k, () => fieldFace(k, { who: 'd', stubble: .3 })); helmetM1(k, { strap: 'para' }) }, [-.2, 0, 0]),
    belt(k, S) { pistolBelt(k, S); for (const at of [.09, .17]) carbinePouch(k, S, { at }); firstAid(k, S, { at: -.1, off: 2.4 }); canteen(k, S, { at: .4 }) },
    chest: (k, S) => suspenders(k, S),
    back: (k, S) => hang(k, S, 1.6, PI, () => { fieldBag(k); k.at(-17, 2, 5, () => lampTripod(k), [0, 0, .05]) }, { off: 1.6 }),
  }),
}

// ================================================================ the winter of 1944: the field suit of 1943 and the light machine gun
/** A flap with a point in its middle that covers a hidden button, on a surface S (with its pockets on it: padded()). [y, v]: the middle of its upper edge, side: 1 at his left, -1 at his right, w: half its width as an angle, h: how long, tip: how much longer in the middle. */
const pointFlap = (k, S, y, v, side, { w = .4, h = .26, tip = .13, m = 'main' } = {}) => flat(k, S, [[y, v - w], [y, v + w], [y - h, v + w * .98], [y - h - tip, v], [y - h, v - w * .98]].map(([a, b]) => [a, b * side]), { m, h: .045, size: .2 })
/**
 * The field jacket of 1943: long, of dark green cotton, its buttons hidden under a flap, a broad collar and lapels worn open, two large pockets that bulge on the breast and two inside the skirt of which only the flaps show, all four flaps with a point, a cord that draws the waist in, loops on the shoulders, one button at each cuff.
 * patchOn(k, S): the badge on the left upper arm, rankOn(k, S): stripes on both.
 */
export const jacket43 = ({ m = 'main', shirt = 'rubber', stud = 'ink', fat = .07, long = 1.3, patchOn = null, rankOn = null } = {}) => {
  const A = coats.feldbluse({ m }), rows = trunk(fat).map(q => { const y = -q[0], d = y > .3 && y < .9 ? .05 : y < .05 ? -.03 : 0; return [q[0], q[1], q[2] + d, q[3] + d, q[4] + d, q[5]] })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); rankOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .36; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .018, { even: true, seg: 6 }); button(k, S, y - .16, -1.8, { m: stud, r: .8 }); return S },
    torso(k) {
      const S = cloth(k, rows, { m, n: 24, seg: 1.8, id: 65, open: true, folds: [[1.5, 1.35, .8, .55, .05, .12], [1.5, -1.35, .8, -.55, .05, .12], [.34, 1.0, .8, -.12, .06, .12, .7], [.32, -1.05, .8, .12, .06, .12, .7], [.3, 2.4, .9, -.2, .055, .12, .7], [.32, -2.4, .9, .2, .055, .12, .7], [1.0, PI, 1.1, .05, .03, .14, .5]] })
      shirtNeck(k, S, { m: shirt }); foldCollar(k, S, ...openCollar({ neck: 2.64, start: [1.62, .07], tip: [1.3, .62], fall: .42 }), { m, off: .06, h: .04 }); pen(k, S, [[1.5, -.16], [.8, -.16], [0, -.16]], .02, { even: true })
      k.mirror(() => { flat(k, S, [[2.22, 1.36], [2.27, 1.55], [2.22, 1.74], [1.93, 1.75], [1.93, 1.36]], { m, h: .05 }); button(k, S, 2.2, 1.55, { m: stud, r: .75, d: .05 }) })
      const pads = [1, -1].map(side => softPocket(k, S, 1.2, .78, { side, w: 17, h: 17.5, deep: 3.4, flap: 0, corner: 3, m })), T = padded(S, pads); for (const side of [1, -1]) pointFlap(k, T, 1.24, .78, side); return T
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .1, fat), { m, n: 22, seg: 1.6, id: 65, folds: [[-.16, .9, .8, .1, .05, .1, .6], [-.2, -1.0, .8, -.1, .05, .1, .6], [-.6, 2.5, .8, .25, .045, .1], [-.66, -2.4, .8, -.25, .045, .1], [-1.0, .1, .7, .1, .03, .1]] })
      pen(k, S, [[-.1, -.16], [-.6, -.16], [-long + .01, -.16]], .02, { even: true }); for (const side of [1, -1]) pointFlap(k, S, -.4, .82, side, { w: .37, h: .2, tip: .14 }); return S
    },
  }
}
/** The trousers of that suit as the riggers changed them: a pocket of pale canvas with one stud outside on each thigh and tapes that hold it down, bloused over tall laced boots. patch: the slot of the canvas. */
export const trousers43 = ({ m = 'main', patch: c = 'trim', shoe = 'frame', stud = 'ink', band = c } = {}) => {
  const T = trousers({ m, fat: .05, to: 1.46, puff: .08, boots: { m: shoe, lace: 'ink' }, wear: jumpBoots({ m: shoe }) })
  return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s), high = softPocket(k, S, -.6, 1.5, { w: 18, h: 23, deep: 3.4, flap: .28, corner: 1.4, pleat: true, m: c, stud, studs: [[0, 2]], r: .95 }); if (band) tieTape(k, S, -1.24, { m: band, high, y0: -.6, v0: 1.5, v: 1.5 }); return S } }
}
/** The cloth belt of the Browning machine guns: a band of pale web that holds the cartridges in its loops, their brass and their points stand out at both edges. P: places in centimetres, out(p): which way its outer face looks there. m: the web, round: the cartridges, step: how far apart they are, w: how wide the web is. */
export function clothBelt(k, P, out, { m = 'trim', round = 'frame', step = 1.95, w = 4.4 } = {}) {
  const at = t => { const s = Math.min(1, Math.max(0, t)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, b = P[i], c = P[i + 1], a = P[i - 1] ?? b.map((x, j) => 2 * x - c[j]), d = P[i + 2] ?? c.map((x, j) => 2 * x - b[j]); return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  let len = 0, was = at(0); for (let i = 1; i <= 60; i++) { const p = at(i / 60); len += Math.hypot(...sub(p, was)); was = p }
  const n = Math.max(2, Math.round(len / step)), way = t => unit(sub(at(t + .015), at(t - .015))), up = p => unit(out(p)); ribbon(k, Array.from({ length: n * 2 + 1 }, (_, i) => { const p = at(i / n / 2), o = up(p), h = i % 2 ? 1.25 : .75; return [p.map((x, j) => x + o[j] * h), o] }), w, .25, { m, under: true })
  // each cartridge: the case as a bar of four sides, the shoulder and the point of the bullet
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m: round }); for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, p = at(t), o = up(p), y = way(t), x = unit(cross(o, y)), ring = (d, r) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => p.map((v, j) => v + x[j] * d + o[j] * (.35 + a * r) + y[j] * b * r)), N = [o, y, o.map(v => -v), y.map(v => -v)], R = [ring(-3.7, .8), ring(2.3, .8), ring(3.1, .64), ring(4.6, .3)]
    for (let e = 0; e < 3; e++) for (let j = 0; j < 4; j++) { const q = (j + 1) % 4; k.quad(R[e][j], R[e][q], R[e + 1][q], R[e + 1][j], [N[j], N[q], N[q], N[j]]) } k.quad(...[...R[0]].reverse(), x.map(v => -v))
  } })
}
/**
 * The light machine gun Browning M1919A6, 1.35 m long and 14.7 kg: a flat steel box, a round jacket with holes, a stepped piece at the muzzle, a bipod under it, a handle on two clamps above the jacket, a pistol grip and a shoulder stock of sheet steel with a deep curve. The belt goes in from its left, the handle of the bolt stands out at its right.
 * belt: how much of the cloth belt hangs from it, in centimetres (0: none). down: which way that is, as [x, y, z] of the weapon. cone: the flash hider of later years on the muzzle. legs: 'open' or 'shut'.
 */
export const m1919a6 = { len: 135, butt: [0, -1.5, -29], grip: { at: [0, -6, -3.6], bar: [0, .96, .28], thick: 1.8 }, grip2: { at: [0, -2.4, 48], thick: 2.6 }, muzzle: 97, shoulder: -28, draw(k, { belt = 34, down = [0, -1, 0], cone = false, legs = 'open', m = 'metal', cloth: web = 'trim', round = 'frame' } = {}) {
  const turn = (prof, n = 12, slot = m) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m, b = .2, rot) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }), rot), wire = (P, r = .42, slot = m) => k.tube(P, r, { m: slot, n: 5, step: 1 })
  // the box with its lid, the latch and the feed on top, the plate of the rear sight and the row of rivets
  fin(k, [[4, 4.4], [4, -4.8], [42.4, -4.8], [42.4, 4.4]], 5.6, { m, b: .3 }); fin(k, [[8, 4.2], [40.4, 4.2], [39.6, 5.7], [9, 5.7]], 5.0, { m, b: .3 }); box(0, -4.6, 13, 6.2, 1.5, 19, m, .2); box(0, 5.4, 33, 6.4, 1.2, 9); k.at(0, 5.6, 29.4, () => k.lathe([[.7, 0], [.7, 1.5], [0, 1.7]], { n: 7, m }))
  box(2.95, 1.4, 34.6, .5, 4.2, 9.6, 'ink', 0); box(3.2, -.9, 34.6, 1.0, .7, 10.4); fin(k, [[4.4, 4.2], [13, 4.2], [13, 2.4], [10.4, -1.6], [8.6, -1.6], [5.4, 2]], 6.3, { m, b: .15 }); box(0, 6.8, 9.6, 4.2, 2.6, 7.4); box(0, 8, 6.4, 3.2, 1.6, 1)
  // the front sight, the plug, the eye below, the handle of the bolt at the right
  fin(k, [[39.6, 4], [43, 4], [43, 6.2], [39.6, 6.6]], 4.6, { m, b: .2 }); box(0, 7.4, 41.4, .5, 2.4, .9); k.mirror(() => k.at(2.9, -3.2, 40, () => k.lathe([[1.4, 0], [1.2, .4], [0, .4]], { axis: 'x', n: 8, m }))); box(0, -6.2, 10.6, 1.4, 2, 2.4); box(-2.95, .8, 20, .3, .9, 16, 'ink', 0); k.at(-3, .8, 24, () => k.lathe([[0, -3.8], [.9, -3.6], [.8, -.6], [.55, 0]], { axis: 'x', n: 7, m }))
  // the jacket with its holes, the bearing in front, the muzzle
  turn([[2.0, 42.2], [2.2, 42.4], [2.2, 83], [2.5, 83.4], [2.5, 91.6], [2.1, 92], [1.6, 92.2], [1.6, 96.4], [1.1, 97], [.7, 97], [.7, 95], [0, 95]], 14); k.one(() => { const n = 13; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = (j + (i % 2) / 2) / 6 * 2 * PI, x = Math.cos(a), y = Math.sin(a); k.at(x * 2.14, y * 2.14, 45 + i * 2.95, () => k.lathe([[.86, .1], [0, .12]], { n: 6, m: 'ink' }), [0, 0, a - PI / 2]) } })
  if (cone) turn([[1.7, 95], [1.8, 98], [2.4, 107], [2.2, 107], [1.4, 98]], 12)
  // the handle: two clamps around the jacket, two arms, a grip of wood along the jacket
  for (const z of [44.6, 56]) { turn([[2.2, z - .9], [2.5, z - .8], [2.5, z + .8], [2.2, z + .9]], 12); wire([[0, 2.4, z], [0, 6, z], [0, 9.6, z]], .5) } k.at(0, 9.6, 50.3, () => k.lathe([[0, -5.9], [1.1, -5.8], [1.35, -4], [1.35, 4], [1.1, 5.8], [0, 5.9]], { axis: 'z', n: 9, m: 'frame' }))
  // the bipod under the bearing
  box(0, -3.6, 87.6, 3, 3, 4); k.mirror(() => k.at(1, -4.6, 87.6, () => { k.lathe([[.62, -24], [.62, -12], [.85, -11.8], [.85, 0]], { n: 7, m }); k.at(0, -24.4, .4, () => k.box(2.2, .6, 6.4, { m, b: .25 }), [.12, 0, 0]) }, legs === 'shut' ? [1.42, 0, .04] : [-.1, 0, .24]))
  // the pistol grip, the guard, the tube and the stock on it
  fin(k, [[-4.4, -1.4], [-.4, -1.4], [-.8, -3], [-2.2, -9.6], [-6.4, -10], [-6.2, -7.6]], 3.0, { m: 'ink', b: .7 }); wire([[0, -2.4, -.6], [0, -5.6, .2], [0, -5.8, 3], [0, -3.6, 4.4]]); wire([[0, -2, 1], [0, -4.6, 1.8]], .4)
  turn([[1.5, 4.2], [1.5, -4], [1.2, -4.2]], 9); turn([[1.6, .2], [2.0, .1], [2.0, -2.8], [1.6, -3]], 10); box(0, -2.4, -1.6, 1.6, 1.8, 1.4)
  fin(k, [[-2.4, 1.9], [-20, 3], [-34, 4.2], [-39.6, 4.9], [-39.9, 3.7], [-34.6, 2.9], [-30.8, .2], [-28.4, -4.4], [-28, -9.6], [-22.6, -8.9], [-18.6, -5.2], [-11.4, -2.1], [-4, -1.5], [-2.4, -1.5]], 3.8, { m, b: 1.1 })
  if (belt) { const [x, y, z] = down, f = (t, o) => [3.4 + o + x * t, 2 + y * t, 34.6 + z * t]; clothBelt(k, [[2.4, 2.0, 34.6], f(-.4, 1.8), f(3, 4.2), f(belt * .5, 4.6), f(belt, 3.8)], p => p[1] > 1.4 ? [.35, 1, 0] : [1, .15, 0], { m: web, round }) }
} }
/** That belt worn over one shoulder and across the breast and the back, on the trunk S. flip: over his right shoulder. d: how far it lies off the cloth, in centimetres. */
export const beltSash = (k, S, { flip = false, d = .8, m = 'trim', round = 'frame', back = true, step = 1.95 } = {}) => {
  const f = flip ? -1 : 1, on = ([y, v]) => { const u = S.to(y), n = S.normal(u, v * f), p = S(u, v * f); return p.map((x, i) => (x + n[i] * d * CM) / CM) }, out = p => { const y = Math.min(2.3, Math.max(.05, p[1] * CM)), u = S.to(y), v = Math.atan2(p[0], p[2] * 1.4); return S.normal(u, v) }
  cm(k, () => { for (const way of [[[2.24, 1.2], [1.9, .82], [1.4, .36], [.8, -.26], [.32, -.9], [.1, -1.5]], ...(back ? [[[2.24, 1.2], [2.0, 2.2], [1.4, 2.9], [.8, 3.6], [.32, 4.3], [.1, 4.78]]] : [])]) clothBelt(k, way.map(on), out, { m, round, step }) })
}

// A machine gunner of a parachute infantry regiment of the 82nd Airborne Division in the Ardennes, January 1945, who goes forward in short rushes: the dark field suit of 1943 with canvas pockets that the riggers sewed on the thighs, trousers bloused over tall brown boots, leather gloves, the badge on his left sleeve, the helmet with the cup on the chin. A pistol and a bottle on the belt, a cloth belt of cartridges across the breast.
// The M1919A6 at his hip: the stock under his right arm, the right hand at the pistol grip, the left at the carrying handle, the legs of the bipod hanging open.
models['us-inf-paratrooper-m1919a6'] = {
  family: 'us-airborne', real: true,
  paint: { main: '#5d5b40', panel: '#b51f2b', trim: '#969068', frame: '#7f4f2b', metal: '#3f4447', rubber: '#4b4f38', glow: '#d9d4c4', accent: '#d49c79', ink: '#15120f', glass: '#1f449f' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.19, .07, .53], rot: [-.3, .34, 0], right: [-.3, .08, -.95], left: [.8, -.6, .05], palm: [-1, .03, -.07], palm2: [-.25, -.97, 0] }, bones: { foot: [.8, 1.36, -1.16], waist: 5.52, hip: [.58, 4.58], bow: .28, chest: .3 }, look: -.1, glove: 'frame',
    gun: { ...m1919a6, grip: { ...m1919a6.grip, bar: [-.01, .87, .5], fixed: true }, grip2: { ...m1919a6.grip2, bar: [.24, -.06, .97], fixed: true } }, coat: jacket43({ patchOn: allAmerican }), legs: underSkirt(trousers43()),
    head(k) { fieldFace(k, { who: 'b', stubble: .9 }); helmetM1(k, { strap: 'para' }) },
    belt(k, S) { pistolBelt(k, S); holster(k, S, { at: -.26 }); firstAid(k, S, { at: -.12, off: 1.4 }); pistolPouch(k, S, { at: .11 }); canteen(k, S, { at: .38 }) },
    chest(k, S) { suspenders(k, S); beltSash(k, S) },
  }),
}
