// US airborne troops. Also the M1A1 carbine with its folding stock, for whoever carries it. Their jump suit, boots and gear are in us-dress.js.
import { SLOTS } from '../../shape.js'
import { Vector3 } from 'three'
import { BELT, button, CM, around, cloth, cm, coats, hang, pen, ribbon, skirt, soldier, trousers, trunk } from './people.js'
import { form, hide } from '../../beasts.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { allAmerican, canteen, carbinePouch, elbow, fieldBag, fieldFace, firstAid, flat, foldCollar, helmetM1, holster, jumpBoots, jumpJacket, jumpTrousers, mk2, openCollar, padded, pistolBelt, pistolPouch, ropeCoil, shirtNeck, shovel1910, sleeveFlag, softPocket, suspenders, tieTape, trenchKnife } from './us-dress.js'

export const models = {}
const PI = Math.PI
export { fieldBag, jumpJacket, jumpTrousers, ropeCoil, sleeveFlag }

/** The M1A1 carbine: a wooden pistol grip, a stock of steel wire with a leather pad for the cheek that folds to the side, a small straight magazine, one hand guard and a short bare barrel. fold: the stock lies folded along its left side, as for a man who has only one hand free. */
export const m1a1 = { len: 90, butt: [0, -8.4, -35], grip: { at: [0, -8, -7.4], bar: [0, .92, .39], thick: 1.9 }, grip2: { at: [0, -1.2, 23], thick: 2.3 }, muzzle: 56, draw(k, { strap: st = 'trim', fold = false } = {}) {
  const wood = rows => hide(k, form(rows.map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 2.8])), { m: 'frame', n: 10, seg: 1 }), turn = (prof, slot = 'metal', n = 9) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = 'metal') => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: .15 }))
  wood([[-9.4, -1.4, -5.4, 1.7], [-5, -1.4, -5.6, 2.1], [2, -.9, -4.8, 2.2], [14, .2, -4, 2.25], [24, .3, -3.7, 2.15], [34, .3, -3.3, 1.9]]); fin(k, [[-9.6, -3.4], [-4.6, -4.6], [-7.2, -14.6], [-11.6, -14.4], [-10.6, -9]], 3.4, { m: 'frame', b: .8 })
  // the wire stock: two rods, the plate behind, the pad
  const stock = () => { k.mirror(() => k.tube([[1.3, -2.4, -9], [1.2, -3.2, -22], [1.1, -4, -34.6]], .55, { m: 'metal', n: 5, step: 1 })); k.mirror(() => k.tube([[1.2, -8.8, -9.8], [1.1, -8, -14], [1.1, -5, -26]], .5, { m: 'metal', n: 5, step: 1 })); fin(k, [[-35.6, -2.6], [-34, -2.8], [-34.4, -9], [-34, -15], [-35.6, -15.2], [-36.2, -9]], 3.2, { m: 'metal', b: .3 }); fin(k, [[-28, -1.6], [-15, -1.2], [-15, -4.6], [-20, -6], [-28, -5.4]], 2.9, { m: 'frame', b: .6 }) }; if (fold) k.at(4.1, 0, -19, stock, [0, PI, 0]); else stock()
  fin(k, [[-6, -1.4], [-4.6, .9], [0, 1.7], [13.4, 1.8], [13.4, -.8], [-5, -2]], 3.1, { m: 'metal', b: .4 }); box(0, 2.6, -2.4, 2.4, 1.8, 2.2); box(-2.4, -.3, 13, .9, 1.2, 14); box(-.4, 1.8, 7, 2, .4, 7, 'ink')
  wood([[13.4, 2, -.6, 1.95], [24, 1.95, -.8, 1.95], [33.4, 1.85, -1, 1.85]]); turn([[2, 33.4], [2.4, 33.6], [2.4, 36], [1.4, 36.6]]); turn([[1, 33], [1, 56], [.5, 56], [.5, 55], [0, 55]]); box(0, 1.8, 53.4, .9, 2.6, 2.2); k.tube([[0, -4.6, -3.6], [0, -7.6, -2.4], [0, -7.8, 2], [0, -4.4, 4]], .42, { m: 'metal', n: 5, step: 1 }); k.tube([[0, -4.4, 0], [0, -6.6, .6]], .4, { m: 'metal', n: 5, step: 1 })
  fin(k, [[6.4, -3.8], [10.8, -3.8], [10.8, -13.8], [6.4, -13.8]], 2.4, { m: 'metal', b: .3 }); if (st) k.tube([[-1.4, -13.4, -10], [-1.4, -19, 0], [-1.4, -19, 14], [-1.4, -11, 27], [-1.2, -3.4, 33]], .75, { m: st, n: 4, step: 2 })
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
 * Paint sprayed or dabbed on by hand: everything of the slot m that fn draws gets blotches with soft edges that run over cloth, pockets, flaps and seams alike, without a line around them. tones: [slot, how much] from the edge of a blotch to its middle (higher numbers: smaller).
 * size: how far the blotches lie apart (1 is 18 cm), seed: another pattern, so that two sleeves differ. field(x, y, z): instead of the blotches, a value for each place in the frame of now. small: triangles with shorter sides than this are not cut at the edge of the paint, somewhat longer ones only at the outer one.
 */
export function sprayed(k, fn, { m = 'main', tones = [['panel', .22], ['rubber', .46]], size = 1.25, seed = 1, field, small = .34 } = {}) {
  const own = Object.hasOwn(k, 'tri'), was = k.tri, from = SLOTS.indexOf(m), to = tones.map(([q, t]) => [SLOTS.indexOf(q), t]), F = lumps(size, seed), G = lumps(size * .4, seed + 7), v = new Vector3(), home = k.m.clone().invert(), mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
  k.tri = function (a, b, c, n, ink, hi) {
    if (this.s !== from) return was.call(this, a, b, c, n, ink, hi)
    const V = [a, b, c].map(p => v.set(...p).applyMatrix4(this.m).applyMatrix4(home).toArray()), f = V.map(([x, y, z]) => field ? field(x, y, z) : F(x, y * .8, z) + .25 * G(x, y, z)), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), wide = Math.max(far(V[0], V[1]), far(V[1], V[2]), far(V[2], V[0]))
    if (Math.min(...f) > to[to.length - 1][1] || Math.max(...f) <= to[0][1] || wide < small) { const mean = (f[0] + f[1] + f[2]) / 3; for (const [slot, t] of to) if (mean > t) this.s = slot; was.call(this, a, b, c, n, ink, hi); this.s = from; return }
    const N = Array.isArray(n?.[0]) ? n : [n, n, n], K = Array.isArray(ink?.[0]) ? ink : [ink, ink, ink]; let P = [a, b, c].map((p, i) => ({ p, n: N[i], k: K[i], f: f[i] }))
    // cut the triangle where the paint begins
    const cut = (Q, t, over) => { const out = []; Q.forEach((q, i) => { const r = Q[(i + 1) % Q.length], A = over ? q.f > t : q.f <= t, B = over ? r.f > t : r.f <= t; if (A) out.push(q); if (A !== B) { const e = (t - q.f) / (r.f - q.f); out.push({ p: mix(q.p, r.p, e), n: q.n && mix(q.n, r.n, e), k: q.k && mix(q.k, r.k, e), f: t }) } }); return out }
    const put = Q => { for (let i = 2; i < Q.length; i++) was.call(this, Q[0].p, Q[i - 1].p, Q[i].p, Q[0].n && [Q[0].n, Q[i - 1].n, Q[i].n], Q[0].k && [Q[0].k, Q[i - 1].k, Q[i].k], hi) }
    to.forEach(([slot, t], i) => { if (!P.length) return; if (i && wide < small * 1.6) { if (P.reduce((q, x) => q + x.f, 0) / P.length > t) this.s = slot; return } put(cut(P, t, false)); P = cut(P, t, true); this.s = slot }); put(P); this.s = from
  }
  try { return fn() } finally { if (own) k.tri = was; else delete k.tri }
}
/** A coat or trousers for soldier() with that paint on every part of them. */
export const paintedSuit = (C, o = {}) => Object.fromEntries(Object.entries(C).map(([part, fn], i) => [part, typeof fn === 'function' && part !== 'boot' ? (k, a, s, ...x) => sprayed(k, () => fn(k, a, s, ...x), { ...o, seed: (o.seed ?? 1) + i * 3 + (s < 0 ? 1.7 : 0) }) : fn]))
/** A face that is rubbed with burnt cork and grease paint: draw() draws it, forehead, nose, cheeks, jaw and throat get dark, unevenly; around the eyes, on the lips and at the ears the skin stays. In the frame of the head. tones: as in sprayed(). */
export const blackened = (k, draw, { tones = [['rubber', 0]], seed = 5 } = {}) => {
  const F = lumps(6, seed), soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  sprayed(k, draw, { m: 'accent', tones, small: 0, field: (a, b, c) => { const x = a / CM, y = b / CM, z = c / CM, X = Math.abs(x), eye = 1 - soft(.75, 1.4, Math.hypot((X - 3.2) / 2.5, (y - 13.3) / 1.5)), lips = 1 - soft(.8, 1.35, Math.hypot(x / 2.5, (y - 6.3) / .9)); return .3 + .8 * F(x, y, z) - 1.3 * eye - 1.3 * lips - 1.2 * soft(1.5, -1.5, z) - 1.2 * soft(3, -1, y) } })
}
/**
 * The hand signal lamp of the airborne pathfinders (SE-11, 43 cm long): a green tube for the batteries, a wider head with the lens, a grip like that of a pistol with a trigger, a box below, two small posts to aim it, the coloured disc for the lens folded down. In centimetres, the grip at the middle of the hand, the light goes to +Z.
 * m: its paint, lit: the lens, filter: the disc.
 */
export const signalLamp = (k, { m = 'rubber', lit = 'glow', filter = 'frame', steel = 'metal' } = {}) => k.at(0, 6.4, 0, () => {
  const turn = (prof, slot = m, n = 11) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m, b = .25) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }))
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
/** The sleeve of treated paper that shows gas by its colour, hung over the upper arm by a loop on the shoulder strap: wider below, open. S is the upper arm. m: its pale brown. */
export const gasBrassard = (k, S, { m = 'trim', y1 = -.12, y0 = -.98 } = {}) => {
  const at = (p, q, e = 0) => { const v = q * 2 * PI, y = lerp(y1, y0, p), u = S.to(y), n = S.normal(u, v), h = .05 + .07 * p + e + .02 * Math.sin(v * 3 + 1) * p; return S(u, v).map((x, i) => x + n[i] * h) }
  k.piece = 56; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); const N = 20, R = 3; for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => at(a / R, b / N)), n = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => S.normal(S.to(lerp(y1, y0, a / R)), b / N * 2 * PI)); k.quad(...q, n) } })
}

// A lightman of the pathfinder team of the 2nd Battalion, 505th Parachute Infantry, 82nd Airborne Division, on a field near Sainte-Mere-Eglise in the first hour of 6 June 1944: he gives the letter of the drop zone to the planes that come in. The jump suit of 1942 painted over by hand with dark green and black, the face blackened, the bare helmet with the cup on the chin, a pale gas sleeve on the right arm, no badges.
// His left hand holds up the signal lamp with its light on, the small carbine waits under his right arm; the folded tripod of the lamp is strapped to the bag on his back.
models['us-inf-pathfinder'] = {
  family: 'us-airborne', real: true,
  paint: { main: '#a99162', panel: '#7b7049', trim: '#aca27c', frame: '#6b3c28', metal: '#40464d', rubber: '#4a4d39', glow: '#ffdf9a', accent: '#d09a77', ink: '#15120f', glass: '#8a2f22' },
  build: (rig, u) => soldier(rig, u, {
    pose: { free: true, place: [-1.35, -.1, 1.3], rot: [.2, .1, 0], right: [-.5, -.3, -1], palm: [-1, .05, 0] }, bones: { foot: [.72, .95, -.8], waist: 5.95, bow: -.02 }, look: .12,
    gun: m1a1, gunOptions: { fold: true }, coat: paintedSuit(jumpJacket({ dark: null, shirt: 'panel', flagOn: gasBrassard })), legs: paintedSuit(jumpTrousers({ dark: null, knife: trenchKnife }), { seed: 20 }),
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
/** The cloth belt of the Browning machine guns: a band of pale web that holds the cartridges in its loops, their brass and their points stand out at both edges. P: places in centimetres, out(p): which way its outer face looks there. m: the web, round: the cartridges, step: how far apart they are. */
export function clothBelt(k, P, out, { m = 'trim', round = 'frame', step = 2.6, w = 3.5 } = {}) {
  const at = t => { const s = Math.min(1, Math.max(0, t)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, b = P[i], c = P[i + 1], a = P[i - 1] ?? b.map((x, j) => 2 * x - c[j]), d = P[i + 2] ?? c.map((x, j) => 2 * x - b[j]); return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  let len = 0, was = at(0); for (let i = 1; i <= 60; i++) { const p = at(i / 60); len += Math.hypot(...sub(p, was)); was = p }
  const n = Math.max(2, Math.round(len / step)), way = t => unit(sub(at(t + .015), at(t - .015))), up = p => unit(out(p)); ribbon(k, Array.from({ length: n * 2 + 1 }, (_, i) => { const p = at(i / n / 2), o = up(p), h = i % 2 ? 1.25 : .75; return [p.map((x, j) => x + o[j] * h), o] }), w, .25, { m, under: true })
  k.one(() => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = at(t), x = unit(cross(up(p), way(t))), q = d => p.map((v, j) => v + x[j] * d + up(p)[j] * .35); k.tube([q(-4), q(1.8)], .78, { m: round, n: 5, step: 1 }); k.tube([q(1.7), q(3.4), q(4.8)], .5, { m: round, n: 4, step: 1 }) } })
}
/**
 * The light machine gun Browning M1919A6, 1.35 m long and 14.7 kg: a flat steel box, a round jacket with holes, a stepped piece at the muzzle, a bipod under it, a handle on two clamps above the jacket, a pistol grip and a shoulder stock of sheet steel with a deep curve. The belt goes in from its left, the handle of the bolt stands out at its right.
 * belt: how much of the cloth belt hangs from it, in centimetres (0: none). down: which way that is, as [x, y, z] of the weapon. cone: the flash hider of later years on the muzzle. legs: 'open' or 'shut'.
 */
export const m1919a6 = { len: 135, butt: [0, -1.5, -29], grip: { at: [0, -6, -3.6], bar: [0, .96, .28], thick: 1.8 }, grip2: { at: [0, -2.4, 50.3], thick: 2.6 }, muzzle: 97, shoulder: -28, draw(k, { belt = 34, down = [0, -1, 0], cone = false, legs = 'open', m = 'metal', cloth: web = 'trim', round = 'frame' } = {}) {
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
export const beltSash = (k, S, { flip = false, d = .8, m = 'trim', round = 'frame', back = true, step = 2.6 } = {}) => {
  const f = flip ? -1 : 1, on = ([y, v]) => { const u = S.to(y), n = S.normal(u, v * f), p = S(u, v * f); return p.map((x, i) => (x + n[i] * d * CM) / CM) }, out = p => { const y = Math.min(2.3, Math.max(.05, p[1] * CM)), u = S.to(y), v = Math.atan2(p[0], p[2] * 1.4); return S.normal(u, v) }
  cm(k, () => { for (const way of [[[2.24, 1.2], [1.9, .82], [1.4, .36], [.8, -.26], [.32, -.9], [.1, -1.5]], ...(back ? [[[2.24, 1.2], [2.0, 2.2], [1.4, 2.9], [.8, 3.6], [.32, 4.3], [.1, 4.78]]] : [])]) clothBelt(k, way.map(on), out, { m, round, step }) })
}

// A machine gunner of a parachute infantry regiment of the 82nd Airborne Division in the Ardennes, January 1945, who goes forward in short rushes: the dark field suit of 1943 with canvas pockets that the riggers sewed on the thighs, trousers bloused over tall brown boots, leather gloves, the badge on his left sleeve, the helmet with the cup on the chin. A pistol and a bottle on the belt, a cloth belt of cartridges across the breast.
// The M1919A6 at his hip: the stock under his right arm, the right hand at the pistol grip, the left at the carrying handle, the legs of the bipod hanging open.
models['us-inf-paratrooper-m1919a6'] = {
  family: 'us-airborne', real: true,
  paint: { main: '#5d5b40', panel: '#b51f2b', trim: '#969068', frame: '#7f4f2b', metal: '#3f4447', rubber: '#4b4f38', glow: '#d9d4c4', accent: '#d49c79', ink: '#15120f', glass: '#1f449f' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.12, .2, .3], rot: [-.13, .4, 0], right: [-.4, -.4, -1], left: [.6, -1, -.1], palm: [-1, .05, 0] }, bones: { foot: [.8, 1.3, -1.1], waist: 5.55, hip: [.58, 4.62], bow: .2 }, look: -.1, glove: 'frame',
    gun: m1919a6, coat: jacket43({ patchOn: allAmerican }), legs: trousers43(),
    head(k) { fieldFace(k, { who: 'b', stubble: .9 }); helmetM1(k, { strap: 'para' }) },
    belt(k, S) { pistolBelt(k, S); holster(k, S, { at: -.26 }); firstAid(k, S, { at: -.12, off: 1.4 }); pistolPouch(k, S, { at: .11 }); canteen(k, S, { at: .38 }) },
    chest(k, S) { suspenders(k, S); beltSash(k, S) },
  }),
}
