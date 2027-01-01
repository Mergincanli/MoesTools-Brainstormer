// British crews and specialists: the man of the Royal Army Medical Corps with the flag of the Red Cross. Also the brassard of 1944, that flag on its lath, the bag for shell dressings, for whoever carries them. His dress is in uk-dress.js.
// The medic paints cloth in white with panel and the crosses with rubber, so his helmet is metal, as his boots.
import { Euler, Quaternion, Vector3 } from 'three'
import { surf, soldier, face, hang, lay, ribbon, sack, strap, around, BELT, CM } from './people.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

/** A red cross of five squares on cloth: B as D.sewn gives it. r: from its middle to the end of an arm, w: half an arm, in centimetres. */
export const redCross = (B, { m = 'rubber', r = 2.7, w = .9, x = 0, y = 0, d = .02 } = {}) => B.cloth([[-w, r], [w, r], [w, w], [r, w], [r, -w], [w, -w], [w, -r], [-w, -r], [-w, -w], [-r, -w], [-r, w], [-w, w]].map(([a, b]) => [a + x, b + y]), m, { d, size: .3 })
/** The brassard of the medical services, on the left upper arm: a white band of linen, 9.5 cm high, with a small red cross on its outer side. For blouse({ badges(k, S, s) { if (s > 0) brassard(k, S, s) } }). */
export const brassard = (k, S, s = 1, { m = 'panel', red = 'rubber', y = -.98, h = 9.5, v = -PI / 2 } = {}) => {
  const F = D.folded(S), u0 = S.to(y + h / 2 * CM), u1 = S.to(y - h / 2 * CM), wave = (p, q) => .012 * Math.sin(q * 2 * PI * 3 + 1) * (p * 2 - 1)
  surf(k, (p, q) => { const e = Math.sin(p * PI) ** .4; return F(u0 + (u1 - u0) * p + wave(p, q), v + PI - q * 2 * PI, (.35 + .75 * e) * CM) }, { m, ps: [0, .08, .3, .5, .7, .92, 1], qs: 24, id: 94, turn: true }); redCross(D.sewn(k, S, s, y, { v, id: 94 }), { m: red, r: 3, w: 1, d: .075 })
}
/** The flag of the Red Cross on a flat lath of wood that runs along +Z from its lower end (z = -9) to 128, in centimetres; the cloth, 64 high and 88 long, is nailed to the lath and flies to -Y. */
export const redCrossFlag = (k, { m = 'panel', red = 'rubber', wood = 'trim', from = 62, high = 64, long = 88, l = 129 } = {}) => {
  k.at(0, 0, l / 2 - 5, () => k.box(2, 4.4, l + 8, { m: wood, b: .35 })); for (const z of [from + 3, from + 22, from + 42, from + high - 3]) k.at(-1.1, 0, z, () => k.lathe([[.7, -.3], [.7, .1], [0, .2]].map(([r, y]) => [r, -y]).reverse(), { axis: 'x', n: 6, m: 'metal' }))
  const F = side => (a, b) => { const t = b * long, sway = Math.sin(b * 6.2 - a * 1.4 + .4) * 5.4 * b ** .8 + 3 * Math.sin(b * 11 + a * 3) * b, fall = .3 * t - .0026 * t * t, z = from + a * high * (1 - .07 * b) + fall + 1.6 * Math.sin(a * PI) * b; return [side * 1.25 + (side > 0 ? -.9 : 0) + sway, 1.6 - t * .965 + 2 * Math.sin(a * 5) * b, z] }
  const half = 24 / high, arm = 8 / high, H = 24 / long, A = 8 / long, us = [0, .5 - half, .5 - arm, .5 + arm, .5 + half, 1], vs = [0, .5 - H, .5 - A, .5 + A, .5 + H, 1]
  for (const s of [-1, 1]) { const f = F(s); for (let j = 0; j < 5; j++) { const isRed = i => (i === 2 && j > 0 && j < 4) || (j === 2 && i > 0 && i < 4); for (let i = 0; i < 5;) { let e = i; while (e < 5 && isRed(e) === isRed(i)) e++; const a0 = us[i], a1 = us[e], b0 = vs[j], b1 = vs[j + 1]; surf(k, (p, q) => f(a0 + (a1 - a0) * p, b0 + (b1 - b0) * q), { m: isRed(i) ? red : m, ps: us.slice(i, e + 1).map(u => (u - a0) / (a1 - a0)), qs: 3, id: 120, turn: s > 0 }); i = e } } }
}
/** The name of a corps on a loop of serge that is slipped over the outer end of each shoulder strap, letters towards the sleeve. Draw it with chest(k, S). text: three or four letters, m: serge, letters: their slot. */
export const slipOn = (k, S, { text = 'RAMC', m = 'main', letters = 'ink', w = 6.4, l = 3.7, high = 1.9 } = {}) => { for (const s of [1, -1]) lay(k, S, 2.0, s * 1.54, () => {
  k.at(0, 0, .35, () => k.box(w, l, .5, { m, b: .18 })); const g = (w - .9) / text.length, e = .17
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m: letters }); [...text].forEach((c, i) => { for (const L of D.LETTERS[c] ?? []) for (let j = 0; j + 1 < L.length; j++) { const [a, b] = [L[j], L[j + 1]].map(([x, y]) => [-(w - .9) / 2 + (i + .14) * g + x / 4 * g * .74, (y / 6 - .5) * high]), q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / q * e, (b[0] - a[0]) / q * e]; k.quad([a[0] - n[0], a[1] - n[1], .64], [b[0] - n[0], b[1] - n[1], .64], [b[0] + n[0], b[1] + n[1], .64], [a[0] + n[0], a[1] + n[1], .64]) } }) })
}, { d: .12 }) }
/** The bag for shell dressings: khaki canvas, 30 wide, 25 high, 8 deep, a flap over half its front with two narrow straps, below it the round white patch with the red cross. In centimetres from the middle of its upper edge; its strap is sewn to both ends: bagStrap. */
export const dressingBag = (k, { m = 'trim', white = 'panel', red = 'rubber', metal = 'glass' } = {}) => {
  for (const s of [-1, 1]) ribbon(k, [[[s * 14.9, -8, 3.6], [s, 0, .1]], [[s * 14.9, 1, 3.4], [s, 0, .1]]], 3.8, .45, { m, under: true }); sack(k, 29, 25, 8, { m, e: 7, top: .97, low: .96, n: 14 }); k.at(0, .3, 4, () => k.box(29.4, 1.3, 8.4, { m, b: .4 })); D.flat(k, [[-14.6, .9], [14.6, .9], [15, -8.6], [13.8, -10], [-13.8, -10], [-15, -8.6]], 7.9, .8, m)
  for (const s of [1, -1]) { D.block(k, s * 9.4, -5.4, 8.7, 2.2, 15, .5, m, 0); D.buckle(k, s * 9.4, -12.4, 8.8, 3.3, metal, m) }
  const ring = r => Array.from({ length: 18 }, (_, i) => [Math.sin(i / 9 * PI) * r, -16.8 + Math.cos(i / 9 * PI) * r]).reverse(), c = P => P.map(([x, y]) => [x, y - 16.8]).reverse(); D.flat(k, ring(4.6), 8.2, .5, white, 0); D.flat(k, c([[-3.2, 1.1], [3.2, 1.1], [3.2, -1.1], [-3.2, -1.1]]), 8.7, .25, red, 0); D.flat(k, c([[-1.1, 3.2], [1.1, 3.2], [1.1, -3.2], [-1.1, -3.2]]), 8.72, .25, red, 0)
}

/** Where the strap leaves the bag that belt(k, S) hangs at y, v, off: its two upper corners, the front one first, each with the way out of the body, in the frame of the chest. bones: as given to soldier(). */
const corners = (S, y, v, off, { bow, chest }) => { const u = S.to(y), [a, , c] = S.normal(u, v), l = Math.hypot(a, c), n = [a / l, 0, c / l], p = S(u, v), q = new Quaternion().setFromEuler(new Euler(bow, -chest, 0, 'YXZ')).invert().multiply(new Quaternion().setFromEuler(new Euler(0, -chest * .5, 0))), to = w => new Vector3(...w).applyQuaternion(q).toArray(); return [-1, 1].map(s => ({ at: to([0, 1, 2].map(i => p[i] + n[i] * (off + 3.4) * CM + [n[2], 0, -n[0]][i] * s * 14.9 * CM + (i === 1 ? -1.4 * CM : 0))), n: to([n[0] + n[2] * s * 1.2, .1, n[2] - n[0] * s * 1.2]) })) }
// A private of the Royal Army Medical Corps before Cassino in Italy, 24 March 1944, runs bent down to a man who is hit, under the flag of the Red Cross, as a photograph shows him: the flat helmet in its net without any cross, the brassard on his arm, small pack, knitted gloves, no weapon.
const LATH = { len: 137, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [-1, -.7, 0], thick: 2.2 }, grip2: { at: [0, 0, 40], bar: [0, 0, 1], back: [.1, -1, 0], thick: 2.2 }, muzzle: 128, trigger: false, draw: k => redCrossFlag(k) }, RUN = { hip: [.54, 4.72], waist: 5.62, foot: [.62, 1.6, -1.75], bow: .46, chest: .02 }; let bag
models['uk-inf-medic'] = {
  family: 'uk-crews-and-specialists', real: true,
  paint: { main: '#6d5d40', panel: '#e9e4d6', trim: '#a2966c', frame: '#523c28', metal: '#32312a', rubber: '#b3261f', glow: '#ffffff', accent: '#d7a684', ink: '#15120f', glass: '#b08f4a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.86, -.15, 1.2], rot: [-.52, .42, 0], right: [-.9, -.4, -.6], left: [1, -.5, -.1] }, bones: RUN, look: .05,
    gun: LATH, glove: 'main', coat: D.blouse({ pattern: 1942, stud: 'frame', badges(k, S, s) { if (s > 0) brassard(k, S, s) } }), legs: D.serge({ plain: true }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: .3, tired: .5 }); D.mk2(k, { m: 'metal', net: 'main' }) }, [-.2, 0, 0]),
    belt(k, S) { D.belt37(k, S); D.frontEnds(k, S); hang(k, S, BELT - .1, around(S, BELT, .68), () => D.bottle37(k), { off: 1.4 }); const v = around(S, BELT, .27); hang(k, S, BELT - .3, v, () => dressingBag(k), { off: 2.4 }); bag = corners(S, BELT - .3, v, 2.4, RUN) },
    chest(k, S) { D.straps37(k, S, { d: 1.3 }); D.overShoulder(k, S, [bag[0], [.42, .92], [1.0, .4], [1.6, -.2], [1.98, -.74], { x: -.54, z: .22 }, { x: -.6, z: -.05 }, { x: -.56, z: -.34 }, [1.75, -2.5], [.95, -PI - .1], [.3, -PI - .7], bag[1]], 3.8, { h: .45, d: 3, under: true }); slipOn(k, S) },
    back: (k, S) => hang(k, S, 2.08, PI, () => D.pack37(k), { off: 1.2 }),
  }),
}
