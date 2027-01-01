// The dress, the gear and the weapons of the Italian soldier, 1940 to 1943: North Africa, Sicily, Italy. For every man who fought for the king's army there.
// Drawn after museum pieces and period photographs. All gear, helmets and weapons are in centimetres; the man's left is +X, his front +Z.
//
//   head(k) { italianFace(k); m33(k, { plume: true }) }           the steel helmet of 1933, with the cock feathers of the Bersaglieri
//   coat: sahariana({ flame: FLAMES.bersaglieri })                 the desert jacket with its shoulder cape; tunic40() is the one of wool
//   legs: breeches({ wrap: 'trim' })                               full breeches and cloth bands around the shin
//   belt(k, S) { belt91(k, S); pouches1907(k, S) }
//
import { Euler, Matrix4, Vector3 } from 'three'
import { rect } from '../../shape.js'
import { cover, form, hide } from '../../beasts.js'
import { cross, dot, fin, lerp, sub, unit } from '../../forms.js'
import { handShape } from './body.js'
import { BELT, CM, WRIST, around, button, chinStrap, cloth, cm, face, flex, hang, lay, patch, pen, ribbon, round, sack, shell, strap, surf, trousers, wraps } from './people.js'
import { bodice, fallCollar, overHelmet, pale, rest, shoulderStraps, sleeve, steelButton, tunic, tunicPocket } from './de-dress.js'
import { breeches as ridingBreeches } from './de-officers.js'
import { dyed, dyedShell, jumpBoots2, looseTrunk, patchOn, sleeves } from './de-dress-special.js'
import { flat as sewnFlat, headRay, toned } from './us-dress.js'
import { folded, overShoulder, sewn } from './uk-dress.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), soft = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x) }
const free = (k, m, fn, id) => { if (id !== undefined) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
/** A point on a smooth line through points. */
const smooth = (V, t) => { const s = clamp(t, 0, 1) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }

// ---------------------------------------------------------------- small shapes, in centimetres
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const flat = (k, pts, z, h, m, b = 0) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** The outline of a round piece. */
const disc = (r, n = 12, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.sin(i / n * 2 * PI) * r, y + Math.cos(i / n * 2 * PI) * r])
/** A plain star of five points, r from its middle to a point: the star that every Italian soldier had on his collar. */
const STAR = (r, x = 0, y = 0) => Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, q = i % 2 ? r * .42 : r; return [x + Math.sin(a) * q, y + Math.cos(a) * q] })
/** The angle v at which the surface S is x away from the middle of the body at the height y. */
const sideAt = (S, y, x) => { const u = S.to(y), s = Math.sign(x) || 1; let a = 0, b = PI / 2; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; if (S(u, c)[0] < Math.abs(x)) a = c; else b = c } return s * (a + b) / 2 }
/** A list of [x, y] on the front of the body S as the [height, angle] the shared helpers take. */
const onFront = (S, pts) => pts.map(([x, y]) => [y, sideAt(S, y, x)])

// ================================================================ his weapon
// In centimetres: the trigger is at z = 0, the bore at y = 0, the muzzle to +Z, the man's right hand side is -X. Measured on photographs and on the army's own drawing of the Model 91 arms.
const side = (k, pts, th, m, o = {}) => fin(k, pts, th, { m, b: Math.min(.4, th * .16), ...o })
/** Wood with round sides through [z, top, low, half width, squareness]. */
const wood = (k, rows, { m = 'frame', n = 12, seg = 1 } = {}) => hide(k, form(rows.map(([z, a, b, w, e = 2.8]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, e])), { m, n, seg })
const turned = (k, prof, m = 'metal', o = {}) => k.lathe(prof, { axis: 'z', n: 10, m, ...o })
const pipe = (k, z0, z1, r, m = 'metal', y = 0, n = 10) => k.at(0, y, 0, () => turned(k, [[0, z0], [r, z0], [r, z1], [r * .55, z1], [r * .55, z1 - 1], [0, z1 - 1]], m, { n }))
const block = (k, x, y, z, w, h, l, m = 'metal', o = {}) => k.at(x, y, z, () => k.box(w, h, l, { m, b: Math.min(.3, Math.min(w, h, l) * .2), ...o }), o.rot)
const wire = (k, P, r, m = 'metal', step = 2, n = 5) => k.tube(P, r, { m, n, step })
/** A steel band around the wood at z, l long. */
const band = (k, z, top, low, w, l = 1.5, m = 'metal', e = 2.6) => wood(k, [[z - l / 2, top, low, w, e], [z + l / 2, top, low, w, e]], { m })
/** A sling that hangs under a gun from z0 to z1, at x beside it. */
const sling = (k, z0, y0, z1, y1, sag, m = 'trim', x = 1.5, w = 2.4) => ribbon(k, Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [x, lerp(y0, y1, t) - Math.sin(t * PI) * sag, lerp(z0, z1, t)] }).map((p, i, L) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(14, i + 1)], t = i / 14, q = 1.05 * Math.sin(PI * clamp(t * 1.25 - .125, 0, 1)), u = unit([0, b[2] - a[2], -(b[1] - a[1])]); return [p, [Math.sin(q) * (x > 0 ? 1 : -1), u[1] * Math.cos(q), u[2] * Math.cos(q)]] }), w, .35, { m, under: true })

/** What all Carcano arms share: bolt, receiver, trigger guard and the box for six rounds. straight: the bolt handle of the long rifle, sight: 'leaf' (the curved leaf that stands on two cheeks) or 'fixed'. */
function carcanoAction(k, { straight = false, sight = 'leaf' } = {}) {
  // the knurled safety and the cocking piece, the bolt, the receiver ring
  turned(k, [[0, -4.2], [.7, -4.2], [1.05, -3.7], [1.05, -2.4], [.75, -2.2], [.75, -1.4], [1.1, -1.2], [1.1, -.2], [0, -.2]]); block(k, 0, 1.15, -1.8, .7, .8, 2.2)
  side(k, [[-1.2, -2.4], [-.6, .9], [4.4, 1.2], [4.6, -.4], [12, -.4], [12.2, 1.3], [16.4, 1.3], [17.4, .9], [17.4, -2.6]], 2.9, 'metal', { b: .4 }); pale(k, () => pipe(k, 4.2, 12.4, .8, 'metal', .15, 8)); block(k, -1.0, -.1, 8.4, 1.2, 1.2, 7, 'ink', { b: .1 })
  // the handle of the bolt: straight out on the long rifle, bent down on the carbines
  const e = straight ? [-6.6, -.1, 5.0] : [-3.3, -4.1, 5.0]; k.tube(straight ? [[-.6, .2, 5.0], [-3, .1, 5.0], e] : [[-.6, .2, 5.0], [-2.5, -.1, 5.0], [-3.1, -1.6, 5.0], e], .48, { m: 'metal', n: 6, step: 2 }); pale(k, () => k.at(...e, () => k.lathe([[0, -1], [.72, -.72], [1.02, 0], [.72, .72], [0, 1]], { n: 9, m: 'metal', soft: true })))
  // the guard, the trigger, and the sheet steel box that slopes down in front of it
  wire(k, [[0, -6, -3.4], [0, -7.6, -3.0], [0, -9.0, -1.4], [0, -9.5, .6], [0, -9.3, 3]], .42); wire(k, [[0, -5.6, .9], [0, -7.0, .3], [0, -8.1, .9]], .34, 'metal', 1)
  side(k, [[2.8, -5], [2.8, -8.6], [3.6, -9.4], [5.2, -9.4], [13.2, -7.6], [14.3, -6.8], [14.9, -4.6]], 2.3, 'metal', { b: .3 })
  // the barrel swells before the ring; its sight
  turned(k, [[0, 16.2], [1.25, 16.2], [1.1, 20], [.95, 23], [0, 23]])
  if (sight === 'leaf') { k.mirror(() => side(k, [[18.2, 1.0], [18.2, 1.9], [22.6, 2.7], [24.6, 1.9], [24.8, 1.0]].map(([z, y]) => [z, y]), 0.1, 'metal')); k.mirror(() => k.at(.75, 0, 0, () => side(k, [[18, .8], [18.2, 1.7], [20.8, 2.6], [23.2, 2.4], [24.6, 1.4], [24.8, .8]], .5, 'metal', { b: .1 }))); side(k, [[17.8, 1.6], [25.8, 1.5], [26.0, 2.1], [18.4, 2.5]], 1.3, 'metal', { b: .15 }); block(k, 0, 2.7, 18.4, 1.9, 1.0, .5) }
  else { block(k, 0, 1.3, 21, 1.7, 1.1, 2.6); k.mirror(() => block(k, .5, 2.1, 20.4, .6, .8, .8)) }
}
/** The bayonet of the carbines, folded back under the barrel: a slim blade on a block that turns under the muzzle. open: set up in front of it. */
function foldedBayonet(k, z, { open = false } = {}) {
  // the block with its ring around the barrel, the screw at its left and the small lever at its right
  side(k, [[z - 4.4, 1.0], [z - .2, 1.0], [z, -1.6], [z - .7, -2.0], [z - .4, -3.3], [z - 2.4, -3.9], [z - 4.5, -3.5]], 2.0, 'metal', { b: .3 }); k.at(1.05, -2.3, z - 2.3, () => k.lathe([[.95, 0], [.95, .35], [0, .4]], { axis: 'x', n: 9, m: 'metal' })); block(k, -1.2, -2.3, z - 2.2, .5, .8, 2.6, 'metal', { rot: [-.45, 0, 0] })
  side(k, [[z - 3.6, .9], [z - 3.2, 2.3], [z - 1.9, 2.3], [z - 1.2, .9]], .8, 'metal', { b: .1 })
  const B = open ? [[z - 2.4, -3.3], [z + 2, -3.2], [z + 31, -1.9], [z + 34.6, -1.5], [z + 31, -1.2], [z + 1, -1.5]] : [[z - 3.4, -3.3], [z - 7.5, -3.2], [z - 9, -3.0], [z - 26.4, -3.3], [z - 26.4, -2.5], [z - 9.4, -2.1], [z - 7, -1.7], [z - 3.4, -1.6]]; pale(k, () => side(k, B, .75, 'metal', { b: .15 }))
}
const carbineStock = (k, m) => { wood(k, [[-32.6, -5.7, -16.0, 1.7], [-31.4, -5.3, -16.0, 2.05], [-24, -4.6, -13.3, 2.1], [-17, -3.8, -10.6, 2.05], [-13.6, -3.55, -9.3, 1.95], [-11, -4.0, -8.4, 1.85], [-7.6, -2.9, -7.4, 1.9], [-3.6, -1.5, -6.6, 2.1], [2, -.9, -6.2, 2.35], [14, -.7, -5.1, 2.4], [20, -.2, -4.6, 2.2], [27, 0, -4.1, 2.05], [33.2, 0, -3.6, 1.9]], { m }); side(k, [[-33.5, -5.4], [-32.4, -5.2], [-31.8, -16.1], [-32.6, -16.3]], 3.5, 'metal', { b: .25 }) }
const CARBINE = { butt: [0, -10.6, -33], finger: [-.3, -7.6, .6], grip: { at: [0, -6.1, -9.6], bar: [0, .78, .63], thick: 2.1, wood: { at: [0, -6.0, -9.6], dir: [0, .29, .96], w: 1.9, h: 2.6 } }, grip2: { at: [0, -2.2, 23.4], thick: 2.2 } }
/** The cavalry carbine, Moschetto 91, 92 cm long: a leaf sight, the barrel bare from half way on, a bayonet that folds back under it. fixed: the version of 1938 with one fixed sight. open: the bayonet set up. The Bersaglieri, the Folgore and most men of the arms had it. */
export const moschetto91 = { len: 92, ...CARBINE, muzzle: 59.2, draw(k, { strap: st = 'trim', fixed = false, open = false, wood: w = 'frame' } = {}) {
  carbineStock(k, w); carcanoAction(k, { sight: fixed ? 'fixed' : 'leaf' })
  wood(k, [[fixed ? 22.4 : 26, 1.25, -.6, 1.7, 2.4], [30, 1.2, -.7, 1.65, 2.4], [34, 1.1, -.8, 1.6, 2.4]], { m: w }); band(k, 34.3, 1.3, -3.8, 1.95, 2.6); k.mirror(() => k.at(1.9, -1.9, 34.3, () => k.lathe([[.6, 0], [.6, .35], [0, .4]], { axis: 'x', n: 8, m: 'metal' })))
  pipe(k, 35, 59.2, .82); foldedBayonet(k, 59.2, { open })
  // the sling runs along his left side, from the slot in the butt to the nose cap
  block(k, 2.0, -9.4, -26.4, .5, 3.6, 1.2); if (st) sling(k, -26, -9.6, 34, -3.0, 6.5, st, 2.3)
} }
export const moschetto38 = { ...moschetto91, draw: (k, o = {}) => moschetto91.draw(k, { fixed: true, ...o }) }
/** The infantry rifle of 1891, 128 cm long: a straight bolt handle, a fore end that reaches almost to the muzzle with two bands, the cleaning rod under it. Most of the infantry and all coastal troops had it. */
export const fucile91 = { len: 128.5, butt: [0, -11, -35.4], finger: [-.3, -7.6, .6], grip: { at: [0, -6.2, -10], bar: [0, .78, .63], thick: 2.1, wood: { at: [0, -6.1, -10], dir: [0, .28, .96], w: 1.9, h: 2.6 } }, grip2: { at: [0, -2.2, 28], thick: 2.2 }, muzzle: 93, draw(k, { strap: st = 'trim', wood: w = 'frame' } = {}) {
  wood(k, [[-35, -5.7, -16.2, 1.7], [-33.8, -5.4, -16.2, 2.1], [-25, -4.6, -13.4, 2.15], [-18, -3.9, -10.8, 2.05], [-14.4, -3.6, -9.5, 1.95], [-11.6, -4.1, -8.5, 1.85], [-8, -3.0, -7.5, 1.9], [-3.6, -1.5, -6.6, 2.1], [2, -.9, -6.2, 2.35], [14, -.7, -5.2, 2.4], [30, -.1, -4.6, 2.15], [47, -.1, -3.9, 2.0], [64, -.2, -3.3, 1.75], [82, -.3, -2.9, 1.6]], { m: w }); side(k, [[-35.9, -5.4], [-34.8, -5.2], [-34.2, -16.3], [-35, -16.5]], 3.6, 'metal', { b: .25 })
  carcanoAction(k, { straight: true }); wood(k, [[26.4, 1.35, -.6, 1.75, 2.4], [36, 1.25, -.7, 1.7, 2.4], [51, 1.1, -.7, 1.55, 2.4]], { m: w })
  // the lower band with its swivel, the nose cap with the stud for the bayonet
  band(k, 47.6, 1.35, -4.1, 2.1, 1.8); wire(k, [[0, -3.9, 47.2], [0, -5.4, 46.8]], .4, 'metal', 1); wire(k, [[1.5, -5.4, 46.6], [1.4, -6.4, 46.4], [-1.4, -6.4, 46.4], [-1.5, -5.4, 46.6], [1.5, -5.4, 46.6]], .3, 'metal', 1)
  band(k, 82, 1.15, -3.1, 1.75, 3.2); block(k, 0, -3.6, 82.4, 1.4, 1.2, 2.4); pipe(k, 24, 93, .8); k.at(0, -2.0, 0, () => turned(k, [[0, 80], [.38, 80], [.38, 89], [.62, 89.2], [.62, 91.4], [0, 91.4]], 'metal', { n: 6 })); side(k, [[89.4, .7], [89.9, 2.2], [90.8, 2.2], [91.3, .7]], .8, 'metal', { b: .1 })
  wire(k, [[0, -13.6, -24.6], [0, -15, -24.4]], .4, 'metal', 1); if (st) sling(k, -24.4, -14.9, 46.4, -6.3, 5.5, st, .2)
} }
/** The Beretta Model 1938, 95 cm long: a full stock of walnut with two long hollows on each side, a round jacket full of holes, four slots at the muzzle, two triggers, the magazine far in front. rounds: 20 or 40. Few men had it: paratroopers, assault engineers, the police. */
export const mab38 = { len: 94.6, butt: [0, -8.6, -35.4], finger: [-.3, -7.4, .5], grip: { at: [0, -6.2, -10], bar: [0, .8, .6], thick: 2.2, wood: { at: [0, -6.1, -9.9], dir: [0, .22, .975], w: 1.9, h: 3.1 } }, grip2: { at: [0, -2.4, 29], thick: 2.3 }, muzzle: 59.5, draw(k, { strap: st = 'trim', rounds = 40, wood: w = 'frame' } = {}) {
  wood(k, [[-35.4, -2.7, -14.7, 1.8], [-34.2, -2.3, -14.5, 2.15], [-26, -2.4, -12.4, 2.2], [-18, -2.5, -10.3, 2.1], [-14.6, -2.55, -9.5, 2.0], [-12.4, -3.1, -10.3, 1.95], [-10.4, -3.3, -10.6, 1.95], [-8.4, -2.8, -9.3, 2.0], [-6.2, -1.9, -7.4, 2.1], [-3, -.7, -6.5, 2.3], [6, -.5, -6.2, 2.35], [14, -.4, -5.7, 2.35], [24, -.3, -5.0, 2.25], [31, -.2, -4.5, 2.1], [36, -.3, -4.1, 1.95], [37.8, -.8, -3.4, 1.5]], { m: w }); side(k, [[-36, -2.5], [-35.2, -2.2], [-34.8, -14.7], [-35.6, -14.8]], 3.6, 'metal', { b: .25 })
  // the hollows for the hand on both sides
  for (const [a, b, y] of [[22.6, 30.8, -1.7], [5.4, 15.8, -1.8]]) k.mirror(() => { const X = 2.36, P = [[a + .9, y + .1], [b - .9, y + .1], [b, y - .55], [b - .7, y - 1.0], [b - 1.2, y - .5], [a + 1.2, y - .5], [a + .7, y - 1.0], [a, y - .55]]; free(k, 'ink', () => { for (const [i, j, l, h] of [[0, 1, 4, 5], [1, 2, 3, 4], [5, 6, 7, 0]]) k.quad(...[i, j, l, h].map(n => [X, P[n][1], P[n][0]]), [1, 0, 0]) }) })
  // the round receiver with its cap, the jacket with its holes, the slots of the brake
  turned(k, [[0, -8.6], [.6, -8.6], [.8, -8.2], [1.6, -8.1], [1.9, -7.7], [1.9, -5.2], [1.55, -5], [1.55, 24], [0, 24]], 'metal', { n: 14 }); turned(k, [[0, 23.6], [1.7, 23.6], [1.7, 25.4], [1.4, 25.6]], 'metal', { n: 14 }); pale(k, () => turned(k, [[1.4, 25.6], [1.4, 54], [1.55, 54.2], [1.55, 59.5], [.8, 59.5], [.8, 57.5], [0, 57.5]], 'metal', { n: 14 }))
  free(k, 'ink', () => { for (let i = 0; i < 11; i++) for (let j = 0; j < 6; j++) { const a = (j + .25 + (i % 2) * .5) / 6 * 2 * PI, z = 27.6 + i * 2.25, n = [Math.sin(a), Math.cos(a), 0]; if (z < 37.5 && Math.cos(a) < .35) continue; const P = Array.from({ length: 8 }, (_, t) => { const q = t / 8 * 2 * PI, b = a + Math.cos(q) * .72 / 1.42; return [Math.sin(b) * 1.43, Math.cos(b) * 1.43, z + Math.sin(q) * .72] }), c = [n[0] * 1.45, n[1] * 1.45, z]; for (let t = 0; t < 8; t++) k.tri(c, P[(t + 1) % 8], P[t], n) } })
  for (const z of [55.3, 56.4, 57.5, 58.6]) block(k, 0, 1.35, z, 1.9, .5, .45, 'ink', { b: 0 })
  // the port, open to the left above the wood; the slide with its small handle at the right
  pale(k, () => k.at(.55, 1.2, 18.8, () => k.box(1.6, .5, 4.8, { m: 'metal', b: .15 }), [0, 0, -.5])); block(k, -1.65, .3, 11, .5, 1.1, 15, 'metal'); k.tube([[-1.7, .3, 14.6], [-3.4, .2, 14.8]], .5, { m: 'metal', n: 7, step: 1 })
  // the sights, the stud for the bayonet
  side(k, [[9, 1.3], [9, 2.0], [10.4, 2.2], [14.6, 2.6], [15.6, 1.9], [15.6, 1.3]], 1.5, 'metal', { b: .15 }); block(k, 0, 2.9, 10, 1.7, 1.1, .5); block(k, 0, 1.9, 54, 1.5, 1.0, 2.2); side(k, [[52.9, 2.2], [53.5, 3.5], [54.2, 3.5], [54.8, 2.2]], .6, 'metal', { b: .08 }); block(k, 0, -1.8, 48.4, 1.1, .9, 3)
  // the magazine, its housing, the guard and both triggers
  side(k, [[16.8, -4.2], [25.4, -4.2], [24.6, -5.6], [17.4, -6.1]], 3.1, 'metal', { b: .25 }); side(k, [[18.4, -5], [21.8, -5], [21.8, rounds > 20 ? -24 : -14.6], [18.4, rounds > 20 ? -24 : -14.6]], 2.1, 'metal', { b: .25 })
  wire(k, [[0, -6.2, 3.8], [0, -8.2, 3.5], [0, -9.4, 2.2], [0, -9.5, -1.6], [0, -8.4, -3], [0, -6.4, -3.3]], .4); for (const z of [.6, -1.6]) wire(k, [[0, -5.8, z + .4], [0, -7.3, z], [0, -8.6, z + .6]], .32, 'metal', 1)
  // the sling on his left: a loop on the band in front, a bar in the butt behind
  band(k, 32, .3, -4.6, 2.25, 1.2); wire(k, [[2.3, -1, 32], [3.0, -1.2, 32], [3.0, -3.2, 32], [2.3, -3.4, 32]], .28, 'metal', 1); block(k, 2.15, -7.6, -29.4, .5, 4.4, .8); if (st) sling(k, -29.2, -8, 31.8, -2.6, 8.5, st, 3.0, 2.6)
} }
/** The Breda Model 1930, 123 cm long, the light machine gun of every squad: a pistol grip under a short wooden butt, a square housing with the fixed box for twenty rounds sticking out at its right, a slotted jacket around the ribbed barrel with a knob to lift it, a long cone at the muzzle. legs: 'down', 'folded' (back under the jacket) or null. Measured on museum photographs. */
export const breda30 = { len: 123, butt: [0, -3, -37.5], finger: [-.3, -6.4, .4], grip: { at: [0, -8.6, -4.2], bar: [0, .93, .36], thick: 2.3 }, grip2: { at: [0, -2.4, 52], thick: 2.5 }, muzzle: 85, draw(k, { legs = 'down', wood: w = 'frame' } = {}) {
  wood(k, [[-37, 2.2, -8.8, 1.7], [-35.6, 2.3, -8.9, 2.1], [-26, 1.7, -7.2, 2.1], [-19, 1.3, -6.1, 2.0], [-16.6, .2, -5.6, 1.9], [-14.8, -.7, -5.2, 1.85], [-6, -.8, -4.5, 1.9]], { m: w }); side(k, [[-38.4, 2.9], [-37.2, 3.1], [-36.4, 1.8], [-34.4, -9.1], [-35.4, -9.4]], 3.7, 'metal', { b: .3 }); k.mirror(() => block(k, 2.02, -2.6, -25.4, .3, 3.2, 1.6, 'ink', { b: 0 }))
  // the grip and the trigger in its bow
  k.loft([[-13.2, -6.6, 1.25, 1.7], [-12.4, -6.5, 1.45, 2.0], [-9, -5.0, 1.45, 1.9], [-6, -3.6, 1.5, 2.0], [-4.4, -3.2, 1.3, 2.4]].map(([y, z, a, b]) => ({ y, p: rect(a * 2, b * 2, .7).map(([x, q]) => [x, q + z]) })), { m: w, soft: true })
  // the receiver: a tube on a flat body, a cap behind, the rear sight on top of it
  turned(k, [[0, -7.6], [1.6, -7.6], [1.9, -7], [1.9, 16], [0, 16]], 'metal', { n: 12 }); side(k, [[-9.4, 1.9], [-6, 2.1], [-6, -4.7], [-10.6, -4.5], [-10.6, .6]], 2.5, 'metal', { b: .3 }); side(k, [[-6, .4], [16, .4], [16, -2.6], [4.4, -2.8], [3.6, -4.6], [-6, -4.8]], 2.9, 'metal', { b: .3 }); wire(k, [[0, -4.4, 3.8], [0, -7.0, 3.4], [0, -8.0, 1.6], [0, -7.6, -1.2], [0, -6.2, -2.4]], .4); wire(k, [[0, -4.4, .9], [0, -5.8, .3], [0, -6.9, .9]], .34, 'metal', 1)
  block(k, 0, 2.5, .8, 2.4, 1.4, 7.6); k.mirror(() => side(k, [[-3, 2.8], [-3, 5.4], [-1.8, 5.6], [-1, 4.4], [5, 4.0], [5, 2.8]], .5, 'metal', { b: .1 })); block(k, 0, 4.4, -2.2, 1.9, 1.3, .6)
  // the housing with the raised frame of its lid; at its right the box for the rounds on its hinge, with the slot that shows them, and the cocking handle
  block(k, 0, 1, 25.8, 6.0, 8.2, 19.4, 'metal', { b: .6 }); block(k, 0, 5.3, 25.8, 4.6, .7, 20.4); for (const z of [16.2, 35.4]) block(k, 0, 5.6, z, 5.2, 1.2, .8); block(k, 0, -3.4, 26, 3.4, 1.4, 15)
  block(k, -8.4, .3, 24.6, 11, 2.9, 9.4, 'metal', { b: .4 }); block(k, -8.6, 1.78, 24.6, 8.6, .12, 1.5, 'ink', { b: 0 }); block(k, -14, .3, 24.8, .9, 3.4, 10.4); k.at(-3.6, .3, 30.2, () => k.lathe([[.7, -2], [.7, 2], [0, 2.1]], { n: 8, m: 'metal' })); k.tube([[-3, -.6, 15.2], [-3.9, -1.6, 15.2], [-3.9, -4.6, 15.6], [-3.9, -5.6, 14.6]], .6, { m: 'metal', n: 6, step: 1 })
  // the jacket with long slots, the ribs of the barrel in them, the knob on the barrel
  turned(k, [[0, 35.4], [2.7, 35.4], [2.7, 39.6], [2.2, 40], [2.2, 58.4], [0, 58.4]], 'metal', { n: 12 }); k.mirror(() => { block(k, 2.16, .3, 52.6, .2, 1.3, 9, 'ink', { b: 0 }); block(k, 2.16, .3, 44, .2, 1.3, 5.6, 'ink', { b: 0 }); pale(k, () => { for (let i = 0; i < 6; i++) block(k, 2.2, .3, 42 + i * .8, .3, 1.2, .35, 'metal', { b: 0 }) }) }); k.at(0, 2, 43.4, () => k.lathe([[.8, 0], [.8, 1.6], [2.5, 2.0], [2.8, 2.6], [2.5, 3.3], [0, 3.5]], { n: 12, m: 'metal' }))
  turned(k, [[0, 58.2], [2.6, 58.2], [2.6, 61], [1.3, 61.6], [.95, 62.6], [.9, 75.6], [1.3, 75.8], [1.3, 77.2], [1.05, 77.4], [1.9, 85], [1.5, 85], [.5, 79], [0, 79]], 'metal', { n: 12 }); side(k, [[59.2, 2], [59.2, 4.6], [60, 5.2], [60.8, 4.6], [60.8, 2]], 1, 'metal', { b: .15 })
  if (legs) for (const s of [1, -1]) { const A = [s * 1.6, -2.6, 59.6], B = legs === 'down' ? [s * 16, -35.5, 66.6] : [s * 2.4, -4.6, 24.5], at = t => A.map((v, i) => lerp(v, B[i], t)); wire(k, [A, at(.22)], 1.15, 'metal', 1, 8); wire(k, [at(.2), B], .85, 'metal', 1, 8); k.at(...B, () => k.box(legs === 'down' ? 3.4 : 1.2, legs === 'down' ? 1 : 3.4, 6, { m: 'metal', b: .3 }), legs === 'down' ? [.1, 0, s * -.1] : [0, 0, 0]) } block(k, 0, -2.6, 59.6, 4.6, 2.0, 2.6)
} }

// ================================================================ head
/** The face of a man after weeks in the sun: face() of people.js with stubble (beard: 0 to 1), or a full beard, creases and a moustache. moustache: true or 'clipped' for a narrow one. */
export const italianFace = (k, { who = 'a', beard = .5, tired = 1, moustache = false, hair = 'frame', ...o } = {}) => face(k, { who, hair, beard: moustache ? [moustache === true ? 'moustache' : moustache, beard] : beard, tired: .75 * tired, id: 70, ...o })
/** A place on a helmet H, and what lies flat on it: fn draws in centimetres, X to the right as you look at it, Y up, Z out. */
const onHelmet = (k, H, a, t, fn) => { const p = H(a, t), n = H.normal(a, t), x = unit(cross([0, 1, 0], n)), y = cross(n, x); flexTo(k, p, x, y, n, fn) }
/** Draws fn in the frame of the three directions x, y, z at p. */
function flexTo(k, p, x, y, z, fn) { const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); k.at(...p, fn, [e.x, e.y, e.z]) }
/** A quad that looks along n, whichever way its corners run. */
const facing = (k, a, b, c, d, n, N) => { const q = cross(sub(c, a), sub(d, b)), m = N ?? n; if (dot(q, n) < 0) k.quad(a, d, c, b, Array.isArray(m[0]) ? [m[0], m[3], m[2], m[1]] : m); else k.quad(a, b, c, d, m) }

/**
 * The steel helmet of 1933: a smooth deep egg that comes low over the neck, its rim turned out only a little; one domed rivet with a hole high on each side and one behind. m: its paint, leather: the strap. strap: 'chin', 'loose' (it hangs under the chin) or null.
 * stencil: the black sign of the arm in front: 'bersaglieri' (number: of his regiment, 3, 7, 8 or 9) or null. plume: the cock feathers of the Bersaglieri on its right side. dress(k, H): what else lies on it.
 */
export function m33(k, { m = 'rubber', leather = 'trim', buckle = 'metal', strap: st = 'chin', stencil = null, number = null, plume: pl = null, tilt = .03, id = 72, dress } = {}) {
  let H; cm(k, () => {
    H = shell(k, { top: 30.4, e: 2.12, z: -.8, tilt, m, id, bend: 3.2, bead: .4, size: a => [round(19.4, 18.9, 18.2, 17.6, 17.2)(a), round(12.5, 12.0, 11.2, 12.0, 12.7)(a)], rim: a => [round(17.3, 16.1, 14.6, 12.9, 12.0)(a), round(1.5, 1.1, .8, 1.2, 1.7)(a)] })
    for (const a of [-PI / 2 - .05, PI / 2 + .05, PI]) onHelmet(k, H, a, a === PI ? .36 : .4, () => { k.lathe([[1.15, -.1], [1.1, .25], [.75, .5], [.4, .52]], { axis: 'z', n: 10, m }); k.lathe([[.42, .54], [0, .55]], { axis: 'z', n: 7, m: 'ink' }) })
    if (stencil === 'bersaglieri') hornSign(k, H, number)
    if (pl) plume(k, H, pl === true ? {} : pl)
    dress?.(k, H)
    if (st === 'loose') ribbon(k, [[8.9, 15.4, -.8], [8.4, 11, 1.2], [6.8, 6.8, 4.6], [3.4, 3.6, 7.8], [0, 2.6, 9], [-3.4, 3.6, 7.8], [-6.8, 6.8, 4.6], [-8.4, 11, 1.2], [-8.9, 15.4, -.8]].map((p, i, L) => [p, unit([p[0] * .9, 1, p[2] + 2])]), 1.5, .3, { m: leather, under: true })
    else if (st) chinStrap(k, { m: leather, y: 13.8, z: -.9, x: 8.9, w: 1.5, buckle, at: .5 })
  }); return H
}
/** The sign of the Bersaglieri, painted black on the front of the helmet: a horn in front of two crossed rifles, a grenade with its flame blown back. */
const NUMBER = { 0: [[[0, 1], [-.8, .4], [-.8, -.4], [0, -1], [.8, -.4], [.8, .4], [0, 1]]], 1: [[[-.5, .55], [.15, 1], [.15, -1]]], 2: [[[-.8, .5], [-.3, 1], [.5, .9], [.7, .35], [-.8, -1], [.9, -1]]], 3: [[[-.7, .9], [.5, .9], [-.1, .1], [.7, -.3], [.4, -.95], [-.8, -.9]]], 4: [[[.4, -1], [.4, 1], [-.8, -.35], [.9, -.35]]], 5: [[[.7, 1], [-.6, 1], [-.7, .1], [.4, .15], [.8, -.4], [.3, -1], [-.8, -.9]]], 6: [[[.6, .95], [-.5, .4], [-.8, -.4], [0, -1], [.8, -.5], [.1, 0], [-.7, -.3]]], 7: [[[-.8, 1], [.8, 1], [-.2, -1]]], 8: [[[0, .05], [-.6, .5], [0, 1], [.6, .5], [0, .05], [-.75, -.5], [0, -1], [.75, -.5], [0, .05]]], 9: [[[.7, .4], [0, 1], [-.7, .5], [0, 0], [.7, .4], [.5, -.5], [-.4, -1]]] }
const DIGITS = { 3: [[[-.5, .9], [.6, .9], [-.1, .1]], [[-.1, .1], [.5, -.3], [.3, -.9], [-.5, -.95]]], 7: [[[-.65, .95], [.65, .95], [-.15, -1.05]]], 8: [[[0, .05], [-.55, .5], [0, 1.05], [.55, .5], [0, .05], [-.65, -.5], [0, -1.05], [.65, -.5], [0, .05]]], 9: [[[.55, .5], [0, 1.05], [-.55, .5], [0, 0], [.55, .5], [.45, -.5], [-.3, -1.05]]] }
function hornSign(k, H, number) {
  const p0 = H(0, .62), at = (x, y) => { const a = x / 12.6, t = clamp(.5 - y / 21, .02, .98), p = H(a, t), n = H.normal(a, t); return [p.map((v, i) => v + n[i] * .12), n] }
  const line = (P, w) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2], Q = [[a[0] - d[0], a[1] - d[1]], [b[0] - d[0], b[1] - d[1]], [b[0] + d[0], b[1] + d[1]], [a[0] + d[0], a[1] + d[1]]].map(q => at(...q)); facing(k, ...Q.map(q => q[0]), Q[0][1], Q.map(q => q[1])) } }
  if (!p0) return
  free(k, 'ink', () => {
    line(disc(1.75, 14).concat([disc(1.75, 14)[0]]), .36); for (const P of DIGITS[number] ?? []) line(P, .32)
    // the butts below, the muzzles above, the mouth of the horn at his right and its tube around the ring
    for (const s of [1, -1]) { line([[s * 1.5, -1.9], [s * 2.1, -2.7]], .6); line([[s * 2.1, -2.7], [s * 2.9, -4.1]], 1.05); line([[s * 1.5, 1.6], [s * 2.5, 2.7]], .42) }
    line([[-1.9, .3], [-3.1, .9]], .5); line([[-3.0, 1.6], [-3.3, .1]], .55); line([[-1.5, -1.6], [0, -2.35], [1.5, -1.6], [2.2, -.3], [2.0, .7]], .34); line([[-1.3, -2.7], [0, -3.0], [1.3, -2.7]], .28)
    // the flame: thin tongues that bend over to both sides
    for (const [a, b, c, h] of [[-.7, -2.0, -2.9, 4.1], [-.45, -1.5, -1.9, 4.9], [-.2, -.9, -.7, 5.2], [0, -.1, .35, 5.3], [.2, .6, 1.3, 5.1], [.45, 1.3, 2.1, 4.6], [.7, 1.8, 2.5, 3.8]]) line([[a, 2.15], [(a + b) / 2, 2.8], [b, lerp(2.9, h, .55)], [c, h]], .3)
  }, 72)
}
/**
 * The plume of the Bersaglieri: a full bunch of long black cock feathers with a green gloss, in a leather socket on the right side of the hat or the helmet H. They rise out of it, spread to all sides, bow over and hang down beside the head like a mop.
 * a, t: where on H the socket ends, l: the length of the feathers in centimetres, n: how many, lift: how far they stand up, back: how far they blow to the rear. dark, shine: the slots of the feathers and of the gloss on them, tab: the slot of the leather.
 */
export function plume(k, H, { a = -PI / 2 - .05, t = .37, l = 25, n = 66, lift = 1, back = .5, dark = 'ink', shine = 'metal', tab = 'frame' } = {}) {
  const P = H(a, t), N = H.normal(a, t), flatN = unit([N[0], 0, N[2]]), fore = unit(cross([0, 1, 0], N)), O = P.map((x, i) => x + N[i] * 1.3 + (i === 1 ? .6 : 0)), hash = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }, e = l / 25
  // the strip of leather from the socket down to the clip on the rim
  for (let i = 0; i < 5; i++) { const q = lerp(t + .02, .93, i / 4); onHelmet(k, H, a, q, () => toned(k, { [tab]: [tab, 'light'] }, () => k.at(0, 0, .25, () => k.box(2.5, 3.4, .5, { m: tab, b: .1 })))) } onHelmet(k, H, a, .97, () => pale(k, () => k.at(0, 0, .5, () => k.box(2.3, 2.2, .7, { m: 'metal', b: .15 }))))
  onHelmet(k, H, a, t, () => k.at(0, 0, 1, () => k.lathe([[0, -1.6], [1.5, -1.4], [1.7, 1.2], [0, 1.4]], { n: 9, m: tab }))); onHelmet(k, H, a, t + .1, () => pale(k, () => k.at(0, 0, .5, () => k.lathe([[.8, 0], [.6, .4], [0, .5]], { axis: 'z', n: 8, m: 'metal' }))))
  // the way of a feather: w around the socket (0 straight out, + to the rear), R how far out it bows, up and fall its rise and its drop; it never goes into the helmet
  const at = (w, R, up, fall, s, curl = 0) => {
    const o = R * (1 - (1 - s) ** 1.9) + Math.max(0, R - 7) * .35 * s ** 3, q1 = curl * s * s, c = Math.cos(w) * o + Math.sin(w) * q1, d = -Math.sin(w) * o + Math.cos(w) * q1 - back * 5 * s * s, p = O.map((x, i) => x + (flatN[i] * c + fore[i] * d) * e + (i === 1 ? (up * lift * s - (up * lift + fall) * s * s) * e : 0)), q = Math.hypot(p[0], p[2] + .8), r = 13.4 + 1.2 * s
    return q < r && p[1] > 7 ? [p[0] * r / q, p[1], (p[2] + .8) * r / q - .8] : p
  }
  // the thick of it, black
  for (const turn of [false, true]) surf(k, (p, q) => at(lerp(-1.75, 1.8, q), 7.6 + .8 * Math.sin(q * 31), 23, 9.5 + 1.5 * Math.sin(q * 23), p * .9), { m: dark, ps: 6, qs: 12, id: 140, turn })
  const mid = O.map((x, i) => x + flatN[i] * 3 - (i === 1 ? 7 : 0)), S = [0, .16, .36, .6, .84, 1], W = [.6, 1.25, 1.75, 1.8, 1.2, .06]
  for (let i = 0; i < n; i++) {
    const f = (i + .5) / n, w = lerp(-1.8, 1.85, (i * .618034) % 1), R = lerp(5, 12, f ** .8) + 2.6 * hash(i + 17), up = lerp(13, 30, f) + 7 * hash(i + 41), fall = lerp(15, 7, f) + 6 * hash(i + 7), roll = (hash(i + 91) - .5) * 1.3, curl = (hash(i + 23) - .5) * 11
    const C = S.map(s => { const p = at(w, R, up, fall, s, curl), d = unit(sub(at(w, R, up, fall, Math.min(1, s + .03), curl), at(w, R, up, fall, Math.max(0, s - .03), curl))), out = unit(sub(p, mid)), b0 = unit(cross(d, out)), n0 = unit(cross(b0, d)), c = Math.cos(roll), g = Math.sin(roll), b = b0.map((x, j) => x * c + n0[j] * g), n1 = unit(cross(b, d)); return { p, b, n: dot(n1, out) < 0 ? n1.map(x => -x) : n1 } })
    const strip = (from, to, wide, off, up1, slot, lit = 0) => free(k, slot, () => { for (let s = from; s < to; s++) { const A = C[s], B = C[s + 1], e1 = (Q, h, v, y) => Q.p.map((x, j) => x + Q.b[j] * (v * h + off * W[y]) + Q.n[j] * up1), [h1, h2] = [s, s + 1].map(y => wide[y]), to1 = Q => [1, -1].map(v => unit(Q.n.map((x, j) => x * (1 - lit) + v * .5 * Q.b[j] + lit * [0, 1.3, .6][j]))), n1 = to1(A), n2 = to1(B); facing(k, e1(A, h1, 1, s), e1(A, h1, -1, s), e1(B, h2, -1, s + 1), e1(B, h2, 1, s + 1), A.n, [n1[0], n1[1], n2[1], n2[0]]) } }, 140)
    strip(0, 5, W, 0, 0, dark)
    // the gloss: a narrow stripe along the bow of each feather
    if (i > n * .15) { const v = hash(i + 5) > .5 ? .42 : -.42; strip(0, hash(i + 3) > .3 ? 5 : 4, hash(i + 3) > .3 ? [.03, .36, .8, .8, .36, .02] : [.03, .5, .75, .45, .02, 0], v, .07, shine, .65) }
  }
}

/**
 * The Adrian helmet, model 16 in its Italian make: a round bowl with a seam around it, a brim in one piece that slopes down in front and behind, a low crest over the crown; no badge. The coastal divisions still had it in 1943. m: its paint, leather: the thin chin strap, strap: as for m33().
 */
export function adrian16(k, { m = 'rubber', leather = 'trim', strap: st = 'chin', tilt = .02, id = 72, dress } = {}) {
  let H; cm(k, () => {
    H = shell(k, { top: 29.6, e: 2.05, z: -.7, tilt, m, id, bend: 1.15, bead: .35, size: a => [round(18.6, 18.3, 17.8, 17.3, 16.9)(a), round(12.1, 11.6, 10.8, 11.6, 12.2)(a)], rim: a => [round(16.7, 16.2, 16.1, 14.7, 13.9)(a), round(4.3, 3.7, 2.3, 3.3, 4.1)(a)] })
    // the seam where the brim sets out, and the turned edge of the brim
    ribbon(k, Array.from({ length: 33 }, (_, i) => { const a = i / 32 * 2 * PI, n = H.normal(a, .655), p = H(a, .655); return [p.map((x, j) => x + n[j] * .05), n] }), .8, .3, { m })
    // the crest: from above the brow over the crown to the back of the head, its front end cut straight
    const L = Array.from({ length: 15 }, (_, i) => { const s = lerp(.43, -.5, i / 14), a = s > 0 ? 0 : PI, n = H.normal(a, Math.max(.004, Math.abs(s))), p = H(a, Math.abs(s)); return { p: [0, p[1], p[2]], n: unit([0, n[1], n[2]]), h: 2.5 * Math.sin(Math.min(1, (i + .6) / 3.2) * PI / 2) * Math.sin(Math.min(1, (14 - i) / 4) * PI / 2) ** .8 } })
    surf(k, (p, q) => { const i = Math.min(13, Math.floor(p * 14)), f = p * 14 - i, A = L[i], B = L[i + 1], P = A.p.map((x, j) => lerp(x, B.p[j], f)), n = unit(A.n.map((x, j) => lerp(x, B.n[j], f))), h = lerp(A.h, B.h, f), a = (q - .5) * PI, x = Math.sin(a) * 1.5 * (1 - .35 * Math.cos(a)); return [x, P[1] + n[1] * (h * Math.max(0, Math.cos(a)) ** .7 - .2), P[2] + n[2] * (h * Math.max(0, Math.cos(a)) ** .7 - .2)] }, { m, ps: 14, qs: 7, id: id + 1, turn: true })
    surf(k, (p, q) => { const A = L[0], a = (q - .5) * PI, h = A.h, x = Math.sin(a) * 1.5 * (1 - .35 * Math.cos(a)) * p; return [x, A.p[1] + A.n[1] * (h * Math.max(0, Math.cos(a)) ** .7 * p - .2), A.p[2] + A.n[2] * (h * Math.max(0, Math.cos(a)) ** .7 * p - .2)] }, { m, ps: 1, qs: 7, id: id + 1 })
    dress?.(k, H)
    if (st === 'loose') ribbon(k, [[8.7, 15, -.6], [8.2, 11, 1.2], [6.6, 6.8, 4.8], [3.2, 3.8, 7.9], [0, 2.9, 9.1], [-3.2, 3.8, 7.9], [-6.6, 6.8, 4.8], [-8.2, 11, 1.2], [-8.7, 15, -.6]].map(p => [p, unit([p[0] * .9, 1, p[2] + 2])]), 1.1, .25, { m: leather, under: true })
    else if (st) chinStrap(k, { m: leather, y: 13.8, z: -.7, x: 8.7, w: 1.1, buckle: 'metal', at: .5 })
  }); return H
}

/**
 * The side cap of 1935, the bustina, worn out of the line: a boat of cloth that stands highest in front, flaps at both sides that could be let down over the ears, and in front a small peak turned up, with the badge of the arm on it. It goes around the head that face() drew before. m: cloth, badge: the slot of a small grenade badge or null, over: how far it leans to the right.
 */
export const bustina = (k, { m = 'main', badge = 'glass', over = .1, id = 74 } = {}) => cm(k, () => {
  const V = (k.skin?.H.V ?? []).filter(v => v[1] > 14), C = Math.cos(over), D = Math.sin(over), O = [0, 14.6, -1.8], clear = (P, d) => { const p = sub(P, O), r = Math.hypot(...p), n = p.map(x => x / r); let far = r; for (const v of V) { const q = sub(v, O), w = dot(q, n); if (w > .95 * Math.hypot(...q)) far = Math.max(far, w + .42 + d) } return n.map((x, i) => O[i] + x * far) }
  const wrap = q => { const a = q * 2 * PI; return a > PI ? a - 2 * PI : a }, low = a => lerp(15.4, 17.5, soft((Math.cos(a) + 1) / 2)), H = 9.4, put = (a, y, d) => { const t = clamp(y / H, 0, 1), s = Math.sin(a), c = Math.cos(a), x = s * lerp(8.6 + d, .6 + d * .6, t ** 2.6), b = y + t * (c > 0 ? 1.0 * c : 1.9 * c) - .7 * t ** 6 * Math.abs(c) ** 3; return clear([x * C - b * D + .4, low(a) + x * D + b * C, -2 + c * (lerp(10.3 + d, 10.6 + d, t) - 1.6 * t ** 6)], d) }
  const Q = [0, .02, .045, .07, .1, ...Array.from({ length: 21 }, (_, i) => .14 + i * .036), .9, .93, .955, .98, 1], crown = (p, q) => put(wrap(q), p * H, 0), N = (f, p, q) => { const e = .01, n = unit(cross(sub(f(p, q + e), f(p, q - e)), sub(f(p + e, q), f(p - e, q)))); return n[2] < 0 ? n.map(v => -v) : n }
  surf(k, crown, { m, ps: [0, .2, .4, .55, .68, .8, .9, .96, 1], qs: Q, id, turn: true }); surf(k, (p, q) => { const a = crown(1, q * .5), b = crown(1, 1 - q * .5); return a.map((x, i) => lerp(x, b[i], p) - (i === 1 ? .6 * Math.sin(p * PI) : 0)) }, { m, ps: 2, qs: 16, id, turn: true })
  // a flap: its height over the angle, closed at its upper edge
  const flapOf = (a0, a1, top, d, n, slotId) => { const f = (p, q) => { const a = lerp(a0, a1, q); return put(a, top(q) * p, d + .12 * Math.sin(p * PI)) }; surf(k, f, { m, ps: 4, qs: n, id: slotId, turn: true }); surf(k, (p, q) => { const a = f(1, q), b = put(lerp(a0, a1, q), top(q), 0); return a.map((x, i) => lerp(x, b[i], p)) }, { m, ps: 1, qs: n, id: slotId, turn: true }); return f }
  flapOf(.5, 2 * PI - .5, q => 6.3 - 1.1 * Math.cos((q - .5) * 4 * PI) * (Math.abs(q - .5) < .25 ? 1 : 0) - 1.1 * (Math.abs(q - .5) < .25 ? 0 : -1 + 1) - 1.4 * bell(Math.min(q, 1 - q) / .06), .45, 30, id + 1)
  const F = flapOf(-.86, .86, q => 6.0 * Math.sqrt(Math.max(.02, 1 - Math.abs(q * 2 - 1) ** 3.2)), .95, 16, id + 2)
  surf(k, (p, q) => { const a = put(wrap(q), 0, .45); return [a[0] * (1 - .12 * p), a[1] + .3 * p, a[2] * (1 - .1 * p)] }, { m: 'ink', ps: 1, qs: 28 })
  if (badge) { const o = F(.5, .5), n = N(F, .5, .5); k.at(...o.map((v, i) => v + n[i] * .1), () => k.one(() => { k.lathe([[.95, 0], [.9, .3], [0, .45]], { axis: 'z', n: 10, m: badge }); for (const [a, b] of [[-.4, -.55], [0, .1], [.4, .7]]) k.tube([[a, .6, .2], [b, 1.5, .25], [b * .6 + .5, 2.5 - Math.abs(a) * .8, .15]], .42, { m: badge, n: 5, step: 1 }) }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), -over]) }
})

/**
 * The peaked cap of an officer: a crown that stands high in front and falls to the back, the band covered with rows of gold lace for his rank, in front the gold badge of his arm, a broad strap of black patent leather between two gilt buttons. m: cloth, gold, leather: their slots, rows: how many rows of lace (1 to 3 for a lieutenant to a captain: three cover the band). badge: 'artillery' (crossed barrels under a round shell, its flame blown to his left) or null, number: of his regiment, in the middle of the shell, up: how high it stands.
 */
export const officerCap40 = (k, { m = 'main', gold = 'glass', leather = 'metal', dark = 'ink', rows = 3, badge = 'artillery', number = null, up = 8.2, tilt = -.03, id = 73 } = {}) => cm(k, () => k.at(0, 0, 0, () => {
  const B = round(10.5, 9.7, 12.5), R = round(12.0, 12.6, 13.6, 13.9, 13.9, 13.9, 13.9), h = round(up, up * .93, up * .66, up * .42, up * .24, up * .16, up * .14), low = round(18.5, 17.2, 15.5), Z = -.8, TOP = 22.9, put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], turn = q => q * 2 * PI
  surf(k, (p, q) => put(turn(q), B(turn(q)) + .2 * p, lerp(low(turn(q)), TOP, p)), { m, ps: 1, qs: 26, turn: true, id: id + 2 }); surf(k, (p, q) => put(turn(q), B(turn(q)) * (1 - .3 * p), low(turn(q)) + 2 * p), { m: dark, ps: 1, qs: 22 })
  // the lace: each row lies a little over the cloth, a line of the cloth between them
  const lace = (f0, f1, d, slot) => surf(k, (p, q) => put(turn(q), B(turn(q)) + d, lerp(low(turn(q)), TOP, lerp(f0, f1, p))), { m: slot, ps: 1, qs: 26, turn: true, id: id + 3 }); for (let i = 0; i < rows; i++) { const y = .2 + i * .8 / 3; lace(y, y + (rows === 3 ? .267 : .2), .34, gold); if (i) lace(y - .025, y + .025, .37, m); lace(y + .125, y + .142, .36, m) }
  const wall = (a, t) => put(a, B(a) + .2 + (R(a) - B(a)) * t ** .85 + 1.0 * Math.sin(clamp(t, 0, 1) * PI) ** .85, TOP + h(a) * t)
  surf(k, (p, q) => wall(turn(q), p), { m, ps: [0, .12, .3, .55, .8, 1], qs: 32, turn: true, id })
  surf(k, (p, q) => { const a = turn(q), r = R(a) * (1 - p), y = TOP + up * .5 + Math.cos(a) * r * .25, w = Math.min(1, p * 2.4); return put(a, r, (TOP + h(a)) * (1 - w) + y * w + .9 * Math.sin(Math.min(1, p * 2) * PI) * (1 - p)) }, { m, ps: [0, .08, .2, .38, .6, 1], qs: 32, turn: true, id })
  // the piping around its edge, of the same cloth
  k.piece = id - 1; k.one(() => k.tube(Array.from({ length: 33 }, (_, i) => { const a = lerp(-PI, PI, i / 32); return put(a, R(a) + .15, TOP + h(a)) }), .4, { m, n: 4, step: 1 }))
  // the peak of patent leather, steep and rounded, with a raised edge
  const pk = d => (p, q) => { const g = (q * 2 - 1) * 1.02, w = Math.cos((q * 2 - 1) * PI / 2) ** .55, e = put(g, B(g) + .2, 18.9); return [e[0] * (1 + .03 * p), e[1] - (3.3 * p + .5 * p * p) * w - d, e[2] + (5.0 * p - .5 * p * p) * w] }
  surf(k, pk(0), { m: leather, ps: 4, qs: 12 }); surf(k, pk(.5), { m: dark, ps: 1, qs: 12, turn: true }); surf(k, (p, q) => pk(.5 * p)(1, q), { m: leather, ps: 1, qs: 12 })
  // the strap, pushed together in front with its slide, and the buttons
  ribbon(k, Array.from({ length: 19 }, (_, i) => { const a = lerp(-1.42, 1.42, i / 18), p = put(a, B(a) + .55, 19.2 - 1.1 * Math.max(0, Math.abs(a) - .7)); return [p, [Math.sin(a), 0, Math.cos(a)]] }), 1.5, .35, { m: leather }); { const a = .95, p = put(a, B(a) + .95, 18.95); k.at(...p, () => k.box(1.0, 1.9, .5, { m: leather, b: .15 }), [0, a, 0]) }
  k.mirror(() => { const p = put(1.46, B(1.46) + .6, 18.3); k.at(...p, () => k.lathe([[1.0, -.3], [1.0, .25], [.6, .55], [0, .65]], { axis: 'x', n: 10, m: gold })) })
  if (badge !== 'artillery') return
  // embroidered in gold wire: it stands out from the cap
  const on = (x, y, d) => { const a = x / 11.3, t = (y - TOP) / h(a), p = t < 0 ? put(a, B(a) + .5, y) : wall(a, t), n = unit([Math.sin(a), .1, Math.cos(a)]); return p.map((v, i) => v + n[i] * d) }, rod = (P, r, d = .35) => k.tube(P.map(([x, y]) => on(x, y, d)), r, { m: gold, n: 6, step: 1 }), y0 = TOP - 1.0
  for (const s of [1, -1]) k.one(() => { rod([[s * -2.9, y0 - 1.1], [0, y0 + .1], [s * 2.9, y0 + 1.3]], .5); rod([[s * 2.5, y0 + 1.12], [s * 3.1, y0 + 1.4]], .68); rod([[s * -2.3, y0 - .86], [s * -2.9, y0 - 1.1]], .66) })
  // the bomb is a ring of gold cord around black velvet with the number of the regiment; the flame is one leaf of cords that bends over to his left
  k.at(...on(0, y0 + 2.2, .2), () => {
    k.lathe([[1.62, 0], [1.66, .35], [1.4, .7], [1.12, .6], [1.1, .4]], { axis: 'z', n: 16, m: gold }); k.lathe([[1.15, .42], [0, .46]], { axis: 'z', n: 14, m: dark })
    const s = String(number ?? '').split(''), w = s.length > 1 ? .56 : 0; s.forEach((c, i) => pale(k, () => k.one(() => { for (const P of NUMBER[c] ?? []) k.tube(P.map(([x, y]) => [x * .3 + (i - (s.length - 1) / 2) * w * (c === '1' || s[i ? 0 : 1] === '1' ? .9 : 1), y * .62, .56]), .13, { m: gold, n: 5, step: 1 }) })))
  }, [-.12, 0, 0])
  const A = [[-.3, 0], [-1.15, 1.0], [-1.45, 2.1], [-1.05, 3.2], [.2, 4.0], [2.2, 4.25], [4.5, 4.5]], Z1 = [[.3, 0], [.5, .6], [1.1, 1.1], [2.1, 1.35], [3.2, 1.9], [4.3, 3.0], [5.3, 4.5]]
  k.one(() => { for (let i = 0; i < 7; i++) rod(Array.from({ length: 10 }, (_, j) => { const [a, b] = [A, Z1].map(P => smooth(P, j / 9 * (i % 2 ? .97 : 1))); return [lerp(a[0], b[0], i / 6) * .86, y0 + 3.8 + lerp(a[1], b[1], i / 6) * .92] }), i === 3 ? .3 : .27, .3) })
}, [tilt, 0, 0]))

// ================================================================ his hand
/** A flat hand, the fingers stretched and side by side: to shade the eyes, to salute, to point with. Give it to soldier() as hand: (k, q) => (q.trigger ? hand(k, q) : flatHand(k, q)); it lies as hand() does, its back at +X, the fingers to +Z, the thumb at the top. */
const FINGERS = [[3, [[3.2, 3.4], [3.2, 6.1], [1.6, 8], [.2, 9.3]]], [-.3, [[3.1, 3.4], [3.1, 6.8], [1.2, 8.7], [-.8, 9.9]]], [-3, [[2.9, 3.4], [2.7, 5.7], [.6, 7.4], [-1.8, 8]]], [-9, [[2.5, 3], [1.5, 4.8], [-.2, 5.5], [-1.7, 5.8]]]]
export function flatHand(k, { m = 'accent', bend = .1 } = {}) {
  cm(k, () => {
    let arm; if (k.wrist) { const M = k.m.clone().invert().multiply(k.wrist.m), A = new Vector3(...k.wrist.at).applyMatrix4(M), B = new Vector3(...k.wrist.at).add(new Vector3(...k.wrist.to)).applyMatrix4(M); arm = { at: A.toArray(), to: B.sub(A).normalize().toArray() } }
    const H = handShape('open', 2, arm), V = H.V.map(p => {
      const [x, y, z] = p, L = FINGERS.find(([low]) => y > low)[1]; if (z < L[0][1] || y > 6) return p
      // how far along the bent finger, and how far off its middle; then the same on a straight one
      let best = 1e9, s = 0, n = 0, run = 0; for (let i = 0; i < 3; i++) { const [a, b] = [L[i], L[i + 1]], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e), u = ((x - a[0]) * e[0] + (z - a[1]) * e[1]) / l, t = clamp(u, 0, i === 2 ? l + 2 : l), q = Math.hypot(x - a[0] - e[0] / l * t, z - a[1] - e[1] / l * t); if (q < best) { best = q; s = run + t; n = ((x - a[0]) * e[1] - (z - a[1]) * e[0]) / l } run += l }
      const c = Math.cos(bend), d = Math.sin(bend); return [L[0][0] - s * d + n * c, y, L[0][1] + s * c + n * d]
    }), N = V.map(() => [0, 0, 0]); for (const t of H.F) { const n = cross(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); for (const i of t) for (let q = 0; q < 3; q++) N[i][q] += n[q] }
    const U = N.map(unit); free(k, m, () => { for (const [a, b, c] of H.F) k.tri(V[a], V[b], V[c], [U[a], U[b], U[c]]) }, WRIST)
  })
}

// ================================================================ jackets
/** A loose panel of cloth on the surface S: y from top(q) to low(q), the angle from v[0] to v[1] (q from 0 to 1), lying h[0] off at its top and h[1] at its free lower edge. */
function panel(k, S, { top, low, v, h = [.02, .05], m = 'main', id = 66, ps = 4, qs = 10 }) {
  const f = (x, q) => (typeof x === 'function' ? x(q) : x), at = (p, q, e = 1) => { const y = lerp(f(top, q), f(low, q), p), a = lerp(f(v[0], p), f(v[1], p), q), u = S.to(y), n = S.normal(u, a); return S.out(u, a).map((x, i) => x + n[i] * lerp(-.02, lerp(h[0], h[1], soft(p)), e)) }
  surf(k, (p, q) => at(p, q), { m, ps, qs, id }); surf(k, (p, q) => at(1, q, 1 - p), { m, ps: 1, qs, id }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, r), { m, ps, qs: 1, id, turn: q === 1 }); return at
}
/**
 * The flames on the collar, by arm. points: one tongue or two, m: their slot, light: in its lighter tone, edge: the slot of the piping around them or null. bersaglieri crimson with two points, guns and engineers black with one, edged yellow or crimson.
 * bar: a plain oblong patch, as the infantry of a division had it, [slot, slot] for two stripes of colour. oblong: the longer patch of the paratroopers in this slot, bright blue, with wing: [gold, silver] their badge on it, a wing with an open parachute and a sword, behind the star.
 */
export const FLAMES = { bersaglieri: { points: 2, m: 'glass' }, paratroopers: { oblong: 'glass', wing: ['trim', 'metal'] }, artillery: { points: 1, m: 'ink', edge: 'glass' }, engineers: { points: 1, m: 'ink', edge: 'glass' } }
/** Draws a flame and its star on the leaf of a collar. at: the place on the leaf that fallCollar() gives to more(), from: [p, q] of its front end, size: how large. Without a sign it draws the star alone. star: its slot, drawn in the lighter tone. */
export function flame(k, at, { points = 1, m = null, light = false, edge = null, bar = null, oblong = null, wing = null, star = 'metal', from = [.5, .05], size = 1, id = 91 } = {}) {
  const A = at(...from), dir = unit(sub(at(from[0] + .02, from[1] + .3), A)), up = unit(sub(at(from[0] - .2, from[1] + .12), at(from[0] + .2, from[1] + .12))), out = unit(cross(dir, up)), sd = cross(out, dir)
  const place = (x, y, d) => { let p = from[0], q = from[1] + x * .8; const e = 1e-3, R = (p, q) => { const o = sub(at(p, q), A); return [dot(o, dir) - x, dot(o, sd) - y] }; for (let i = 0; i < 7; i++) { const [a, b] = R(p, q), [c, f] = R(p + e, q), [g, h] = R(p, q + e), pa = (c - a) / e, pb = (f - b) / e, qa = (g - a) / e, qb = (h - b) / e, D = pa * qb - pb * qa || 1e-9; p = clamp(p - (a * qb - b * qa) / D, 0, 1); q = clamp(q - (pa * b - pb * a) / D, 0, 1) } return { at: at(p, q, d), n: unit(sub(at(p, q, .1), at(p, q))) } }
  const put = (P, slot, d) => { k.piece = id - 1; free(k, slot, () => { for (let i = 0; i < P.length - 1; i++) { const [x, a, b] = P[i], [x1, a1, b1] = P[i + 1], Q = [place(x * size * CM, b * size * CM, d), place(x1 * size * CM, b1 * size * CM, d), place(x1 * size * CM, a1 * size * CM, d), place(x * size * CM, a * size * CM, d)]; facing(k, ...Q.map(q => q.at), Q[0].n, Q.map(q => q.n)) } }) }
  const tongues = points === 2 ? [[[0, 1.5, 0], [2.4, 1.5, 0], [3.5, 1.3, .05], [4.7, 1.15, .45], [5.7, 1.3, 1.0], [6.5, 1.65, 1.6]], [[0, 0, -1.5], [2.4, 0, -1.5], [3.4, -.05, -1.5], [4.6, -.4, -1.35], [5.5, -.35, -.8], [6.3, -.05, -.1]]] : [[[0, 1.5, -1.5], [2.3, 1.5, -1.5], [3.7, 1.25, -1.25], [4.9, .8, -.6], [5.9, .6, .05], [6.8, .8, .74]]]
  if (bar) bar.forEach((slot, i) => put([[0, 1.5 - i * 3 / bar.length, 1.5 - (i + 1) * 3 / bar.length], [2.6, 1.5 - i * 3 / bar.length, 1.5 - (i + 1) * 3 / bar.length], [5.4, 1.5 - i * 3 / bar.length, 1.5 - (i + 1) * 3 / bar.length]], slot, .016))
  else if (m) { if (edge) put([[-.35, 1.95, -1.95], [2.4, 1.95, -1.95], [4.0, 1.65, -1.65], [5.3, 1.15, -.85], [6.4, .95, -.05], [7.9, 1.15, 1.0]], edge, .012); for (const t of tongues) (light ? pale : (a, f) => f())(k, () => put(t, m, edge ? .022 : .014)) }
  if (oblong) put([0, 1.3, 2.6, 3.9, 5.2, 6.4].map(x => [x, 1.5, -1.5]), oblong, .014)
  if (oblong && wing) {
    const [gold, silver] = wing; toned(k, { [silver]: [silver, 'light'] }, () => {
      put([[2.55, .95, .55], [2.8, 1.25, .3], [3.3, 1.38, .2], [3.8, 1.2, .3], [4.05, .9, .55]], gold, .028)
      put([[2.35, .2, -.15], [3.1, .15, -.75], [4.0, -.1, -1.15], [4.9, -.3, -1.2], [5.6, -.25, -.75], [6.05, .25, .1]], gold, .03); put([[2.5, .62, .2], [3.6, .5, .1], [5.3, .32, .02], [5.7, .12, .08]], silver, .044)
    })
  }
  // the star of five points, white metal
  const C = [oblong ? 1.2 : 1.5, 0], P = STAR(oblong ? .95 : 1.15), e = .05; k.piece = id - 1; pale(k, () => free(k, star, () => { const c = place(C[0] * size * CM, C[1] * size * CM, e); for (let i = 0; i < 10; i++) { const [a, b] = [P[i], P[(i + 1) % 10]].map(([x, y]) => place((C[0] + x) * size * CM, (C[1] + y) * size * CM, .03)), q = cross(sub(a.at, c.at), sub(b.at, c.at)); dot(q, c.n) < 0 ? k.tri(c.at, b.at, a.at, c.n) : k.tri(c.at, a.at, b.at, c.n) } }))
}
const PULL = [[1.36, 1.5, .55, .6, .033, .12, .5], [1.36, -1.5, .55, -.6, .033, .12, .5], [.5, 1.4, 1, -.35, .034, .12, .5], [.46, -1.4, 1, .35, .034, .12, .5], [.2, .9, .9, -.12, .034, .1, 0], [.18, -1, .9, .12, .034, .1, 0], [.24, 2.4, 1, -.25, .04, .12, .5], [.28, -2.4, 1, .25, .04, .12, .5], [1.3, 2.3, .8, .5, .027, .11, .45], [1.3, -2.3, .8, -.5, .027, .11, .45], [.6, 2.75, .6, -.4, .028, .1, 0], [.62, -2.75, .6, .4, .028, .1, 0]]
/** The sleeves of an Italian jacket, with a turned hem and two small buttons; turned: rolled up over the elbow, the forearm bare. */
const armsOf = ({ m, stud, fat = .015, badge = null, cuff = null }) => { const C = sleeve({ m, fat }); return {
  upper(k, a, s, b) { const S = C.upper(k, a, s, b); badge?.(k, S, s); return S },
  fore(k, b, s, bent) { const S = C.fore(k, b, s, bent); pen(k, S, Array.from({ length: 9 }, (_, i) => [-b + .3, i / 8 * 2 * PI]), .016, { even: true, seg: 2 }); for (const y of [.1, .22]) steelButton(k, S, -b + y, .7, { m: stud, r: .62 }); cuff?.(k, S, b, s); return S },
} }
/** What shows in an open jacket: a collarless or an open shirt and the skin of the throat. low: where the jacket closes, wide: how far it stands apart at the top, throat: how far down the shirt is open. tie: the slot of a tie, and then the shirt is shut. */
export function shirtIn({ m = 'panel', tone = 'light', low = 1.2, wide = .36, throat = 1.66, stud = 'metal', collar: fold = false } = {}) {
  return (k, S) => {
    const way = fn => (tone === null ? fn() : toned(k, { [m]: [m, tone] }, fn)), X = y => lerp(.07, wide, clamp((y - low) / (2.1 - low), 0, 1)), top = 2.22, end = low - .04
    way(() => cover(k, S, { u: [S.to(top), S.to(end)], v: [p => sideAt(S, lerp(top, end, p), -X(lerp(top, end, p))), p => sideAt(S, lerp(top, end, p), X(lerp(top, end, p)))], h: .014, m, b: 0, na: 6, nb: 4, sink: .02, worn: false }))
    // the inside of its neck band, and the skin of the throat, which goes on into the neck without a line
    for (const s of [1, -1]) way(() => patch(k, S, [[2.47, 0], [2.47, s * 1.5], [2.34, s * 1.5], [2.25, s * 1], ...onFront(S, [[s * .36, 2.02], [s * .2, 1.96], [s * .12, 2.0]])], m, { d: .03, id: 93 }))
    patch(k, S, onFront(S, [[-.3, 2.46], [.3, 2.46], [.29, 2.28], [.22, 2.1], [.12, 1.9], [.02, throat], [-.1, 1.9], [-.2, 2.1], [-.29, 2.28]]), 'accent', { d: .05, id: 70 })
    pen(k, S, [[throat, .01], [lerp(throat, low, .5), .01], [low, .01]], .016, { even: true, d: .03 }); for (const y of [throat - .12, throat - .42]) if (y > low + .06) steelButton(k, S, y, .012, { m: stud, r: .55, d: .03 })
    // the points of its own collar lie open at both sides of the throat, half under the lapels
    if (fold) for (const s of [-1, 1]) way(() => sewnFlat(k, S, onFront(S, [[s * .03, throat - .02], [s * .09, lerp(throat, 1.9, .6)], [s * .135, 1.9], [s * .2, 2.1], [s * .3, 2.12], [s * .28, 1.9], [s * .27, throat + .1], [s * .22, throat - .16]]), { m, h: .04, size: .25, id: 93 }))
  }
}
/**
 * The jackets of the army, worn open at the neck. cape: the sahariana of sand cotton, whose shoulder cape lies loose over front and back and ends in front in the pointed flaps of the breast pockets; without it the tunic of 1940 of grey-green wool, with four pleated pockets.
 * m: the cloth, stud: its buttons, low: where the front closes, flames: a sign from FLAMES (or { ...one, m: slot }), inner(k, S): what shows in the neck: shirtIn(). straps: shoulder straps, sash: a belt of the same cloth with its buckle, badge(k, S, s): on the sleeves, cuff(k, S, b, s): at the wrists (rank of officers).
 * open: worn unbuttoned down to there, the halves apart. step: how far the legs are spread, for the skirt. long: how far down it goes from the waist.
 */
export function jacket({ m = 'main', stud = 'panel', cape = false, low = 1.2, flames = null, star = 'metal', inner = shirtIn({ low }), straps = true, strapEdge = null, sash = false, badge = null, cuff = null, step = [0, 0], long = 1.3, fat = .035, flare = .05, pockets = true, buttons = [low - .1, low - .48, low - .86], collarM = m, lapel = .44 } = {}) {
  return {
    ...armsOf({ m, stud, badge, cuff }),
    torso(k) {
      const S = cloth(k, bodice(fat), { m, n: 26, seg: 2, id: 65, folds: PULL }); inner?.(k, S)
      // the lapels: the front edges fold back, the left one over the right one where the front closes
      for (const s of [-1, 1]) {
        const end = s > 0 ? -.07 : .05, w = lapel, L = [[end, low - .05], [s * .08 + end * .3, low + .26], [s * .17, low + .56], [s * .25, 2.1], [s * .36, 2.0], [s * .415, 1.885], [s * (w + .1), 1.79], [s * (w + .06), 1.64], [s * (w - .04), low + .3], [s * .23, low + .07], [s * .1 + end * .5, low - .05]]
        sewnFlat(k, S, onFront(S, L), { m, h: s > 0 ? .075 : .06, size: .3 })
      }
      fallCollar(k, S, { m: collarM, h: .045, wide: .5, puff: .03, id: 91, fold: [[.54, 2.18], [.76, 2.3], [1.05, 2.4], [1.4, 2.45], [1.85, 2.48], [2.45, 2.5], [PI, 2.5]], edge: [...onFront(S, [[.38, 1.77], [.52, 1.865], [.67, 1.985]]), [2.11, 1.02], [2.2, 1.5], [2.19, 2.3], [2.14, PI]], more(at) { flame(k, (p, q, d = 0) => at(p, q, .045 + d), { ...flames, star }) } })
      // the front: the left half over the right one, its edge at his right side
      pen(k, S, onFront(S, [[-.1, low - .04], [-.1, .7], [-.1, .35], [-.1, 0]]), .02, { even: true, d: .03 }); for (const y of buttons) if (y > .1) steelButton(k, S, y, 0, { m: stud, r: 1.0, d: .025 })
      if (pockets && !cape) for (const s of [1, -1]) tunicPocket(k, S, [1.4, .56], [.31, .97].map(a => s * a).sort((a, b) => a - b), { m, cut: 'straight', pleat: true, deep: .04, stud })
      if (cape) {
        k.mirror(() => {
          // the pocket hangs from under the cape: rounded below, with a pleat down its middle
          cover(k, S, { u: [S.to(1.5), q => lerp(S.to(.62), S.to(.52), Math.sin(q * PI) ** .5)], v: [q => .27 + .05 * bell((1 - q) / .25), q => 1.0 - .05 * bell((1 - q) / .25)], h: .04, m, b: .025, na: 3, nb: 5, sink: .03, worn: false }); for (const e of [-.07, .07]) pen(k, S, [[1.24, .63 + e], [.58, .63 + e]], .016, { even: true, d: .058, seg: 2 })
          const edge = q => 1.35 - .1 * bell((q - .48) / .13) - .035 * bell(q / .14) - .03 * bell((1 - q) / .2)
          panel(k, S, { top: q => 2.02 + .16 * soft(q * 1.4), low: edge, v: [p => sideAt(S, lerp(2.02, 1.35, p), lerp(.44, .27, soft(p * 1.3))), p => lerp(1.34, 1.16, p)], h: [.02, .075], m, qs: 14 }); steelButton(k, S, 1.31, .65, { m: stud, r: .95, d: .078 })
        })
        // behind it is one piece from arm to arm, open below; the back under it has two deep folds
        panel(k, S, { top: 2.1, low: q => 1.3 - .04 * Math.sin(q * PI) ** 2 + .012 * Math.sin(q * 21), v: [p => lerp(1.66, 1.92, p), p => 2 * PI - lerp(1.66, 1.92, p)], h: [.03, .1], m, qs: 22, ps: 5 }); for (const e of [-.34, .34]) pen(k, S, [[1.24, PI + e], [.7, PI + e * .8], [.06, PI + e * .6]], .02, { seg: 3 })
      } else { k.mirror(() => pen(k, S, [[1.55, 1.95], [1.1, 2.28], [.55, 2.5], [0, 2.54]], .016, { even: true, seg: 3 })); pen(k, S, [[2.1, PI], [1.1, PI], [0, PI]], .016, { even: true }) }
      if (straps) shoulderStraps(k, S, { m, edge: strapEdge, stud, w: 4.6 })
      return S
    },
    pelvis(k) {
      const S = tunic({ year: cape ? 36 : 43, m, stud, long, fat: fat + flare, step }).pelvis(k)
      // the tunic of 1940 has straight flaps, and a pleat down the middle of each pocket
      if (!cape) for (const s of [1, -1]) for (const e of [-.075, .075]) pen(k, folded(S), [[-.4 - .33 * (long - .52) - .03, s * .79 + e], [-.5 * long - .2, s * .79 + e], [-long + .15, s * .79 + e]], .018, { even: true, d: .07 })
      if (sash) { const B = [[BELT + .03, 0], [BELT + .03, PI / 2], [BELT + .03, PI], [BELT + .03, 3 * PI / 2], [BELT + .03, 2 * PI]]; strap(k, S, B, 4.6, { m, h: .3, d: .14, seg: 7 }); clothBuckle(k, S, { m: stud }) }
      return S
    },
  }
}
const clothBuckle = (k, S, { m = 'frame', y = BELT + .03 } = {}) => lay(k, S, y, 0, () => { for (const x of [-2.6, 0, 2.6]) k.at(x, 0, .9, () => k.box(.7, 5.6, .6, { m, b: .15 })); for (const e of [1, -1]) k.at(0, e * 2.5, .9, () => k.box(5.8, .7, .6, { m, b: .15 })) }, { off: .3 })
/** The sahariana: see jacket(). */
export const sahariana = (o = {}) => jacket({ cape: true, ...o })
/** The woollen tunic of 1940: see jacket(). */
export const tunic40 = (o = {}) => jacket({ cape: false, stud: 'metal', ...o })

// ================================================================ legs
/** Cloth bands wound around the shin from below to above, each turn lying half over the one before; the tape that ends them is tied at the outer side below the knee. m: their slot, y: where they begin, below the knee. Give it as wear. */
export const bands = ({ m = 'panel', y = .62, turns = 9 } = {}) => {
  const P = wraps.puttees({ m, y })
  return Object.assign((k, b, s) => {
    const R = [[y - .06, 0, .37, .39, .43], [y + .02, 0, .405, .425, .465], [y + .5, 0, .385, .395, .45], [b - .3, .02, .315, .345, .355], [b - .08, .03, .295, .335, .335], [b + .04, .03, .265, .305, .295]], g = (b - y) / turns
    const at = (p, q) => { const Y = lerp(y - .06, b + .04, p), a = q * 2 * PI, i = Math.max(0, R.findIndex((r, j) => j === R.length - 2 || R[j + 1][0] >= Y)), f = clamp((Y - R[i][0]) / (R[i + 1][0] - R[i][0]), 0, 1), [, z, w, fr, bk] = R[i].map((v, j) => lerp(v, R[i + 1][j], f)), c = Math.cos(a), t = (((Y - y) / g - s * q) % 1 + 1) % 1, r = .02 * t - .012 * bell((1 - t) / .1) + .006 * Math.sin(a * 2 + Y * 9); return [Math.sin(a) * (w + r), -Y, z + c * ((c > 0 ? fr : bk) + r)] }
    const n = turns * 3, ps = Array.from({ length: n + 1 }, (_, i) => i / n); surf(k, at, { m, ps, qs: 14, id: 66 })
    // the edges of the turns, thin, and the tape
    for (let i = 0; i < turns; i++) { const L = Array.from({ length: 9 }, (_, j) => { const q = j / 8, Y = y + (i + .985 + s * q) * g, pr = (Y - y + .06) / (b + .1 - y); return pr < 1 ? at(pr, q) : null }); free(k, 'ink', () => { for (let j = 0; j < 8; j++) { const [u, v] = [L[j], L[j + 1]]; if (!u || !v) continue; const o = p => { const l = Math.hypot(p[0], p[2]) || 1; return [p[0] / l, 0, p[2] / l] }, e = (p, d) => { const n1 = o(p); return [p[0] + n1[0] * .022, p[1] + d, p[2] + n1[2] * .022] }; facing(k, e(u, .006), e(v, .006), e(v, -.006), e(u, -.006), o(u), [o(u), o(v), o(v), o(u)]) } }, 66) }
  }, { foot: k => P.foot(k), boots: P.boots })
}
/** Woollen stockings up to the knee, their top turned over, instead of the cloth bands; for men in the desert and in the mountains. Give it as wear to breeches(). m: their slot, y: where they begin below the knee, turn: how wide the turned top is. */
export const stockings = ({ m = 'panel', y = .66, turn = .3 } = {}) => {
  const P = wraps.puttees({ m, y }); return Object.assign((k, b) => {
    const R = [[y - .04, 0, .36, .38, .42], [y + .5, 0, .375, .385, .445], [b - .3, .02, .305, .335, .345], [b - .08, .03, .285, .325, .325], [b + .04, .03, .262, .302, .292]], at = (Y, q, d) => { const a = q * 2 * PI, i = Math.max(0, R.findIndex((r, j) => j === R.length - 2 || R[j + 1][0] >= Y)), f = clamp((Y - R[i][0]) / (R[i + 1][0] - R[i][0]), 0, 1), [, z, w, fr, bk] = R[i].map((v, j) => lerp(v, R[i + 1][j], f)), c = Math.cos(a); return [Math.sin(a) * (w + d), -Y, z + c * ((c > 0 ? fr : bk) + d)] }
    surf(k, (p, q) => { const Y = lerp(y, b + .04, p); return at(Y, q, .008 * Math.sin(Y * 9 + Math.sin(q * 2 * PI) * 2) * soft(p * 3)) }, { m, ps: 12, qs: 18, id: 66 }); surf(k, (p, q) => at(y - .03 + turn * p, q, .05 * Math.sin(Math.min(1, p * 1.02) * PI) ** .4 + .004 * Math.sin(q * 60)), { m, ps: [0, .06, .2, .5, .8, .94, 1], qs: 30, id: 67 })
  }, { foot: k => P.foot(k), boots: P.boots })
}
/** The breeches that bag out over the knee, and cloth bands wound around the shin down into laced boots of natural leather. m: the cloth, wrap: the slot of the bands (wrapLight: in its lighter tone), shoe: the boots (shoeTone: how much darker than that slot), y: how far below the knee the bands begin, full: how far the cloth bags out. */
export const breeches = ({ m = 'panel', wrap = 'panel', wrapLight = false, shoe = 'accent', shoeTone = .35, lace = 'ink', fat = .1, full = .2, y = .6, wear = null } = {}) => {
  const P = bands({ m: wrap, y }), way = (k, fn) => (wrapLight ? pale(k, fn) : fn()), W = wear ?? Object.assign((k, ...a) => way(k, () => P(k, ...a)), { foot: k => way(k, () => P.foot(k)), boots: P.boots }), T = trousers({ m, fat, to: y + .05, puff: full, wear: W, boots: { m: shoe, lace } })
  return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); pen(k, S, [[.1, PI / 2], [-1.0, PI / 2], [-a, PI / 2]], .014, { even: true }); return S }, boot: k => (shoeTone ? toned(k, { [shoe]: [shoe, shoeTone] }, () => T.boot(k)) : T.boot(k)) }
}

/** For what hangs from the belt over the skirt of a jacket and must not stand off: like rest() of de-dress.js, but it leans out only as much as the hem does (at most `most`, as a slope) and lies close to the cloth over its whole height. */
const lies = (k, S, y, v, fn, { w = 14, h = 22, off = .3, most = .22, turn = 0 } = {}) => {
  const n = S.normal(S.to(y), v), z = unit([n[0], 0, n[2]]), x = [z[2], 0, -z[0]], P = S(S.to(y), v), end = S.at(S.n)[1], rows = []
  for (let i = 0; i <= 12; i++) { const q = y - i / 12 * h * CM; if (q < end) break; const u = S.to(q); let far = -99; for (let j = -20; j <= 20; j++) { const p = sub((S.out ?? S)(u, v + j * .06), P); if (Math.abs(p[0] * x[0] + p[2] * x[2]) / CM < w / 2) far = Math.max(far, (p[0] * z[0] + p[2] * z[2]) / CM) } rows.push([i / 12 * h, far]) }
  const [d, far] = rows.at(-1), s = clamp((far - rows[0][1]) / (d || 1), 0, most), o = Math.max(...rows.map(([a, b]) => b - s * a)) + off
  hang(k, S, y, v, () => k.at(0, 0, o, fn, [-Math.atan(s), 0, turn]))
}
export { lies }

// ================================================================ gear: each piece hangs at [0, 0, 0] with its back on z = 0, for rest(k, S, BELT, around(S, BELT, s), () => piece(k), { w, h })
/** A box of stitched leather or canvas: w wide, h high, d deep, its upper edge at y. */
const crate = (k, w, h, d, m, { y = 0, r = .9, low = 1 } = {}) => k.loft([[y - h, low * .97], [y - h + .5, low], [y - .5, 1], [y, .95]].map(([q, f]) => ({ y: q, p: rect(w * f, d * f, Math.min(r, d * .3)).map(([a, b]) => [a, b + d / 2]) })), { m })
/** The belt of grey-green leather, 4.5 cm wide, with its oblong buckle of two bars and a long end stuck through a loop at his left. */
export function belt91(k, S, { m = 'trim', steel = 'metal', w = 4.5, y = BELT } = {}) {
  strap(k, folded(S), [[y, 0], [y, PI / 2], [y, PI], [y, 3 * PI / 2], [y, 2 * PI]], w, { m, h: .35, d: .25, seg: 7 })
  lay(k, S, y, 0, () => { for (const e of [1, -1]) { k.at(0, e * 2.6, .5, () => k.box(7.4, .75, .6, { m: steel, b: 0 })); k.at(e * 3.35, 0, .5, () => k.box(.75, 5.9, .6, { m: steel, b: 0 })) } for (const x of [-.9, 1.1]) k.at(x, 0, .5, () => k.box(.6, 4.8, .45, { m: steel, b: 0 })); k.at(2.2, 0, .8, () => k.box(3, .4, .35, { m: steel, b: 0 })); k.at(8, 0, .35, () => k.box(1.6, w + .7, .6, { m, b: .15 })) }, { off: .5 })
}
/** A pair of the ammunition pouches of 1907: two boxes side by side, each lid rounded below and closed by a narrow strap on a stud under the box; a steel loop above for the strap around the neck. Two pairs make a set. */
export function pouches1907(k, { m = 'trim', steel = 'metal' } = {}) {
  for (const s of [1, -1]) k.at(s * 4.35, 0, 0, () => {
    crate(k, 8.1, 8.6, 4.8, m, { y: 4.3, r: .6 })
    // the lid: over the top and half down the front
    k.at(0, 4.4, 2.5, () => k.box(8.5, .7, 5.4, { m, b: .25 })); flat(k, [[-4.25, 4.6], [-4.25, 1.9], [-3.5, .5], [-1.8, -.5], [0, -.8], [1.8, -.5], [3.5, .5], [4.25, 1.9], [4.25, 4.6]], 4.8, .45, m, .1)
    flat(k, [[-.95, 1.5], [.95, 1.5], [.8, -4.2], [0, -4.9], [-.8, -4.2]], 5.25, .35, m, .08); pale(k, () => { k.at(0, .6, 5.6, () => k.lathe([[.5, 0], [.4, .25], [0, .3]], { axis: 'z', n: 7, m: steel })); k.at(0, -4.5, 3.4, () => k.lathe([[.45, -1.1], [.55, -.4], [.4, .3]], { n: 7, m: steel })) })
  })
  for (const s of [1, -1]) k.at(s * 1.5, 5.6, .6, () => k.box(.5, 2.8, .5, { m: steel, b: 0 })); k.at(0, 7, .6, () => k.box(3.5, .5, .5, { m: steel, b: 0 }))
}
/** Two pairs of the pouches on the belt in front. at: how far from the buckle the middle of each pair lies, sides: [1, -1] or one of them. The strap that carries them is pouchNeck(), for chest(). */
export function pouchSet(k, S, { m = 'trim', steel = 'metal', at = .115, sides = [1, -1] } = {}) { for (const s of sides) rest(k, S, BELT, around(S, BELT, s * at), () => pouches1907(k, { m, steel }), { w: 17, h: 9, off: .5 }) }
/** The strap of the pouches: from the steel loop of each pair up the chest and around the neck, where the collar hides it, with a small buckle on each side. Give it in chest(). at, sides: as for pouchSet(), d: how far off the jacket in centimetres. */
export function pouchNeck(k, S, { m = 'trim', steel = 'metal', at = .115, sides = [1, -1], d = .9 } = {}) {
  const F = folded(S); for (const s of sides) {
    const a = around(S, .1, s * at), v = Math.atan2(Math.sin(a), Math.cos(a)), P = [[.14, v], [.5, lerp(v, s * .5, .4)], [1.0, s * .5], [1.5, s * .46], [1.84, s * .5], [2.06, s * .72]]
    ribbon(k, Array.from({ length: 19 }, (_, i) => { const [y, a] = smooth(P, i / 18), u = S.to(y), n = S.normal(u, a); return [F(u, a, lerp(d, .15, soft((y - 1.5) / .32)) * CM), n] }), 1.9 * CM, .35 * CM, { m }); lay(k, S, .52, lerp(v, s * .5, .42), () => { for (const e of [1, -1]) { k.at(0, e * 1.1, .5, () => k.box(2.9, .5, .5, { m: steel, b: 0 })); k.at(e * 1.3, 0, .5, () => k.box(.5, 2.6, .5, { m: steel, b: 0 })) } }, { off: d + .25 })
  }
}
/** The water bottle of 1933 for one litre: a flat-bottomed egg in a cover of grey-green wool, a neck of aluminium with a screw cap on a chain. */
export function canteen33(k, { m = 'trim', tin = 'metal', web = 'panel' } = {}) {
  k.at(0, 0, 3.9, () => wood(k, [[-17.6, 1.5, -1.5, 3.2, 2.2], [-17.4, 2.8, -2.8, 4.8, 2.3], [-16.4, 3.4, -3.4, 5.8, 2.3], [-13.5, 3.8, -3.8, 6.6, 2.3], [-10, 3.9, -3.9, 6.9, 2.3], [-6, 3.6, -3.6, 6.2, 2.2], [-3, 2.9, -2.9, 4.5, 2.1], [-1, 2.1, -2.1, 2.6, 2], [.2, 1.8, -1.8, 1.9, 2]], { m, n: 14 }), [-PI / 2, 0, 0])
  pale(k, () => { k.at(0, 0, 3.9, () => k.lathe([[1.7, -.4], [1.7, 1.6], [2.1, 1.7], [2.1, 3.2], [1.5, 3.5], [.6, 3.6], [.6, 4.4], [0, 4.5]], { n: 10, m: tin })); k.tube([[-1.8, 2.4, 4.4], [-2.9, 1.4, 5.2], [-2.6, -.2, 5.6], [-1.6, -.8, 5.4]], .2, { m: tin, n: 4, step: 1 }) })
  // the strap comes out from under the belt and goes down both sides to a loop sewn on the cover
  for (const s of [1, -1]) ribbon(k, [[[s * 6.7, -11.5, 3.9], [1, .1, .1]], [[s * 6.75, -8.5, 3.9], [1, .2, .1]], [[s * 5.9, -5.0, 3.7], [1, .35, .15]], [[s * 5.0, -2.4, 3.0], [1, .4, .3]], [[s * 4.3, -.4, 1.6], [.8, .4, .7]], [[s * 3.9, 1.6, .2], [.4, .3, 1]], [[s * 3.7, 4.4, -.5], [.1, .1, 1]]].map(([p, [x, y, z]]) => [p, unit([s * x, y, z])]), 2.0, .35, { m: web, under: true })
}
/** The end of a bag's strap at its upper corner: it comes out from under the belt and is sewn on behind the lid. */
const ends = (k, x, m) => ribbon(k, [[x, 3.4, -.5], [x, .8, .1], [x * 1.05, -1, 2.6], [x * 1.05, -3.6, 4.6]].map((p, i) => [p, unit([Math.sign(x) * i * .5, .2 * i, 1])]), 2.6, .35, { m, under: true })
/** The bag of the gas mask T35: a tall sack of canvas, rounded below, its lid held by a tab on one button. */
export function maskBag35(k, { m = 'panel', tab = 'trim', stud = 'metal', web = m } = {}) {
  sack(k, 14.5, 30, 9, { m, e: 4.4, top: .84, low: .94, n: 14 }); k.at(0, 1.1, .2, () => sack(k, 13.9, 2.8, 8.6, { m, e: 4.4, top: .95, low: 1, n: 14 })); flat(k, [[-6.8, .1], [-6, .8], [0, 1], [6, .8], [6.8, .1], [6.9, -6], [5.6, -8.4], [2.4, -9.4], [-2.4, -9.4], [-5.6, -8.4], [-6.9, -6]], 8.8, .5, m, .15)
  flat(k, [[-1.3, -4], [1.3, -4], [1.3, -11.6], [0, -12.8], [-1.3, -11.6]], 9.4, .4, tab, .1); k.at(0, -10.8, 9.8, () => k.lathe([[.9, 0], [.75, .4], [0, .5]], { axis: 'z', n: 8, m: stud })); for (const s of [1, -1]) ends(k, s * 6.7, web)
}
/** The haversack of 1939 in small: a flap bag of canvas with two straps, for bread, grenades and mess tin. */
export function breadBag(k, { m = 'panel', tab = 'trim', stud = 'metal', web = m, w = 24, h = 21 } = {}) {
  for (const s of [1, -1]) ends(k, s * (w / 2 - .5), web)
  sack(k, w, h, 7.4, { m, e: 5, top: .96, low: .95, n: 14 }); k.at(0, 1.1, .1, () => sack(k, w + .3, 2.6, 7.2, { m, e: 5, top: .97, low: 1, n: 14 })); flat(k, [[-w / 2 - .1, .2], [-w / 2 + .9, .9], [0, 1], [w / 2 - .9, .9], [w / 2 + .1, .2], [w / 2 + .3, -h * .55], [w / 2 - 1.4, -h * .66], [0, -h * .67], [-w / 2 + 1.4, -h * .66], [-w / 2 - .3, -h * .55]], 7.45, .4, m, .12)
  for (const s of [1, -1]) { k.at(s * w * .27, 0, 0, () => flat(k, [[-1.1, -h * .3], [1.1, -h * .3], [1.1, -h * .8], [-1.1, -h * .8]], 7.9, .35, tab, .08)); k.at(s * w * .27, -h * .7, 8.3, () => pale(k, () => { for (const e of [1, -1]) k.at(0, e * 1.1, 0, () => k.box(3, .4, .4, { m: stud, b: 0 })); for (const e of [1, -1]) k.at(e * 1.3, 0, 0, () => k.box(.4, 2.5, .4, { m: stud, b: 0 })) })) }
}
/** The bayonet of 1891 in its scabbard: wooden grip, steel guard, black scabbard with ribs, in a frog of grey-green leather on the belt. */
export function bayonet91(k, { m = 'trim', steel = 'metal', grip = 'frame' } = {}) {
  flat(k, [[-2.3, 3], [2.3, 3], [2.0, -4], [2.9, -7], [2.9, -14.6], [2.2, -15.6], [-2.2, -15.6], [-2.9, -14.6], [-2.9, -7], [-2.0, -4]], .1, .7, m, .15); k.at(0, 0, 1.9, () => { k.at(0, -7.6, 0, () => k.box(2.3, 1.3, 2.4, { m: steel, b: .2 })); k.at(0, -6.4, 0, () => k.box(1.5, .9, 7.4, { m: steel, b: .2 }), [0, PI / 2, 0]); k.at(0, -2.9, 0, () => k.box(2.4, 6, 1.9, { m: grip, b: .5 })); k.at(.1, .9, 0, () => k.box(2.9, 2.2, 1.9, { m: steel, b: .5 })); k.at(0, -11.4, .5, () => k.box(4.6, 6.4, .8, { m, b: .2 })); side(k, [[-1.2, -8], [1.2, -8], [.95, -40], [0, -41.5], [-.95, -40]], 1.5, steel, { b: .3 }); k.at(0, -41.2, 0, () => k.lathe([[0, -1], [.9, -.6], [.9, .6], [0, .8]], { n: 8, m: steel })) }, [0, PI / 2 * 0, 0])
}
/** The hand grenade S.R.C.M. 35: a small egg of red painted aluminium with its cap and the sheet lever at its side. At its middle, upright. m: its body. */
export const srcm35 = (k, { m = 'glass', tin = 'metal' } = {}) => { k.lathe([[0, -3.4], [1.9, -3.3], [2.5, -2.6], [2.7, -1], [2.7, 1], [2.5, 1.9], [2.2, 2.1]], { n: 12, m, soft: true }); for (const y of [-1.6, 1.3]) k.lathe([[2.72, y - .2], [2.84, y], [2.72, y + .2]], { n: 12, m: tin }); pale(k, () => { k.lathe([[2.3, 2], [2.3, 3.2], [1.8, 4], [0, 4.2]], { n: 10, m: tin }); k.tube([[0, 3.6, 2.0], [0, 2.6, 2.9], [0, -.6, 3.05]], .5, { m: tin, n: 4, step: 1 }) }) }
/** The charge against loopholes: three kilos of explosive in a tin box with a carrying handle on top and, low on its side, the socket for the pole. Its handle is at [0, 0, 0] and runs along z. */
export const boxCharge = { len: 26, grip: { at: [0, 0, 0], bar: [0, 0, 1], thick: 1.1, back: [1, .1, 0] }, draw(k, { m = 'rubber', steel = 'metal', fuse = 'trim' } = {}) {
  k.at(0, -12.2, 0, () => { k.box(10.5, 17, 20, { m, b: .5 }); for (const y of [7.4, -7.6]) k.at(0, y, 0, () => k.box(10.9, .8, 20.4, { m, b: .2 })); k.at(-5.9, -5, 0, () => { k.lathe([[1.5, -5], [1.9, -5], [1.9, 5], [1.5, 5], [1.5, 4], [0, 4]], { axis: 'z', n: 9, m: steel }); for (const z of [-3, 3]) k.at(.7, 0, z, () => k.box(1.6, 4.6, 1.2, { m: steel, b: .2 })) }); k.at(0, 8.9, 7.4, () => k.lathe([[1.5, 0], [1.5, .8], [.8, 1.1], [.8, 2.4], [0, 2.5]], { n: 9, m: steel })); k.tube([[0, 11, 7.4], [1.8, 12.4, 8.4], [4.6, 9.6, 9.4], [5.7, 5, 9.2], [5.7, 1, 7]], .4, { m: fuse, n: 5, step: 2 }) })
  wire(k, [[0, -3.6, -7], [0, -.9, -6], [0, 0, -4.4], [0, 0, 4.4], [0, -.9, 6], [0, -3.6, 7]], .55, steel)
} }
/** The poles for the charge: three lengths of wood of a metre each in a sheath of canvas with a cap of cloth, and the strap that carries it. Its middle is at [0, 0, 0], it stands along y. */
export function poleSheath(k, { m = 'panel', tie = 'trim', wood: w = 'frame', l = 96 } = {}) {
  for (const [x, z, y] of [[-1.9, 0, 0], [1.9, .2, .8], [0, 2.4, -1.2]]) { k.at(x, l / 2 - 8 + y, z, () => k.lathe([[0, -3], [1.5, -3], [1.5, 7.6], [0, 7.9]], { n: 8, m: w })) ; pale(k, () => k.at(x, l / 2 - 2 + y, z, () => k.lathe([[1.62, -1.4], [1.62, 1.6]], { n: 8, m: 'metal' }))) }
  k.loft([[-l / 2, 2.6, 2.0], [-l / 2 + 1, 3.7, 3.1], [-l * .3, 4.0, 3.5], [0, 4.1, 3.6], [l * .2, 4.3, 3.6], [l / 2 - 13, 4.5, 3.8], [l / 2 - 9, 4.8, 4.0], [l / 2 - 8.6, 4.2, 3.4]].map(([y, a, b], i) => ({ y, p: disc(1, 12).map(([x, z]) => [x * a * (1 + .03 * Math.sin(i * 2.3)), z * b + .9]) })), { m, soft: true }); for (const y of [-l * .3, l * .02, l * .3]) k.at(0, y, .9, () => k.lathe([[4.3, -1.1], [4.5, -1], [4.5, 1], [4.3, 1.1]], { n: 12, m: tie }))
}
/** The badge of the assault engineers on the left sleeve, from October 1940: an upright short sword, its point up, before a black bomb with red flames, as the corps still has it, on an oval of grey-green cloth. Its size and ground are not proved. Give it as badge. */
export const sapperBadge = ({ ground = 'trim', bomb = 'ink', fire = 'glass', steel = 'metal', y = -.34 } = {}) => (k, S, s) => {
  if (s < 0) return; const B = sewn(k, S, s, y, { id: 61 }); B.cloth(disc(1, 16).map(([x, q]) => [x * 2.9, q * 4]), ground)
  for (const P of [[[-.5, .3], [-1.5, 1.0], [-1.75, 2.3], [-1.05, 1.75], [-.75, 3.3], [0, 2.2], [.1, .3]], [[-.1, .3], [0, 2.2], [.75, 3.4], [.85, 1.9], [1.7, 2.5], [1.4, 1.0], [.5, .3]]]) B.cloth(P, fire, { d: .03 })
  B.cloth(disc(1.35, 12, 0, -.55), bomb, { d: .036 }); pale(k, () => { B.cloth([[-.34, -1.75], [-.36, .9], [0, 1.9], [.36, .9], [.34, -1.75]], steel, { d: .05 }); B.cloth([[-.95, -2.1], [-.95, -1.7], [.95, -1.7], [.95, -2.1]], steel, { d: .055 }); B.cloth([[-.28, -3.2], [-.28, -2.1], [.28, -2.1], [.28, -3.2]], steel, { d: .05 }) })
}
/** The long strap of a bag or a bottle across chest and back, over every other cloth: from his left hip (hip: 1) over the right shoulder or from the right hip (-1) over the left one. up: how much higher it lies than another one beside it, d: how far off the jacket in centimetres (2 over the cape of the sahariana).
 * to: [at, half], where it goes: at as for around() on the belt, half the width of the bag in centimetres between its two ends; both then slip under the belt there. chest: how far the chest is turned (bones.chest). neck: how far off it lies at the collar, over: how far from the middle it crosses the shoulder: .88 beside the collar, .72 under it. */
export const crossStrap = (k, S, { m = 'panel', w = 2.4, d = 1.9, hip = -1, up = 0, h = .35, low = -.02, over = .88, to = null, chest = 0, neck = d } = {}) => {
  const f = hip, e = up * .7, F = folded(S), pts = [[low, 1.66 * f], [.38 + up, 1.24 * f], [1.0 + up, (.56 - e) * f], [1.58 + up * .7, (-.14 - e) * f], [1.93, (-.92 - e) * f], { x: (-over - up * .3) * f, z: .2 }, { x: (-over - .04 - up * .3) * f, z: -.05 }, { x: (.02 - over - up * .3) * f, z: -.34 }, [1.72, -2.4 * f], [1.3 + up, (-2.85 + e) * f], [.9 + up, (-PI - .25 + e) * f], [.5 + up * .6, (-3.85 + e * .5) * f], [.12, -4.24 * f], [-.14, -4.4 * f]]
  // with a place to go to it runs there by the shortest way, and under the belt it lies close to the cloth
  const off = pts.map(() => d); if (to) {
    const u = S.to(-.1), ring = Array.from({ length: 49 }, (_, i) => S(u, i / 24 * PI)).reduce((l, p, i, R) => (i ? l + Math.hypot(...sub(p, R[i - 1])) : 0), 0) / CM, turn = q => ((around(S, -.1, f * q) + chest / 2) * f % (2 * PI) + 2 * PI) % (2 * PI), a = turn(to[0] * f - to[1] / ring), b = turn(to[0] * f + to[1] / ring) - 2 * PI
    const F0 = y => [y + up * soft(y), lerp(a, -.92 - e, clamp((y + .1) / 2.03, 0, 1)) * f], B0 = y => [y + up * soft(y), lerp(b, -2.4 + e, clamp((y + .1) / 1.82, 0, 1)) * f]
    pts.splice(0, 5, F0(-.15), F0(.05), F0(.5), F0(1), F0(1.5), [1.93, (-.92 - e) * f]); pts.splice(10, 9, B0(1.25), B0(.8), B0(.4), B0(.05), B0(-.15)); off.splice(0, 99, .1, .25, d, d, neck, neck, neck, lerp(d, neck, .6), lerp(d, neck, .3), d, d, d, d, .25, .1)
  }
  const P = pts.map((p, at) => { let u, v; if (Array.isArray(p)) { v = p[1]; u = S.to(p[0]) } else { v = Math.atan2(p.x, p.z); const r = Math.hypot(p.x, p.z); let lo = 0, hi = S.n * .5; for (let i = 0; i < 14; i++) { const c = (lo + hi) / 2, q = S(c, v); if (Math.hypot(q[0], q[2]) < r) lo = c; else hi = c } u = (lo + hi) / 2 } const n = S.normal(u, v); return [...F(u, v).map((x, i) => x + n[i] * off[at] * CM), ...n] })
  // it is drawn tight: the corners over the collar bone and the shoulder blade are rounded off
  let Q = Array.from({ length: (P.length - 1) * 4 + 1 }, (_, i) => smooth(P, i / ((P.length - 1) * 4))); for (let r = 0; r < 10; r++) Q = Q.map((q, i) => { const o = to ? 1 : 0, g = .5 * soft((i / 4 - 2.7 - o) / .8) * soft((8.2 + o - i / 4) / .8); return g > 0 ? q.map((x, c) => x + g * ((Q[i - 1][c] + Q[i + 1][c]) / 2 - x)) : q }); ribbon(k, Q.filter((_, i) => i % 2 === 0).map(q => [q.slice(0, 3), unit(q.slice(3))]), w * CM, h * CM, { m })
}

// ================================================================ officers
/** The rank of an officer on both cuffs: bars of gold lace across the outer side, the top one with a loop: 1 the second lieutenant, 2 the lieutenant, 3 the captain. Give it as cuff to jacket(). gold: its slot. */
export const cuffBars = (n = 3, { gold = 'glass', ground = null } = {}) => (k, S, b, s) => { const B = sewn(k, S, s, -b + .4, { id: 62, v: -PI / 2 + .15 }), w = 3.1; if (ground) B.cloth([[-w - .5, -.5], [w + .5, -.5], [w + .5, n * 1.3 + 1.9], [-w - .5, n * 1.3 + 1.9]], ground); for (let i = 0; i < n; i++) B.cloth([[-w, i * 1.3], [w, i * 1.3], [w, i * 1.3 + .85], [-w, i * 1.3 + .85]], gold, { d: .025, size: .3 }); const y = n * 1.3 - .5; B.lines([[[-.55, y + .2], [-1.15, y + 1.1], [-.8, y + 2.0], [0, y + 2.35], [.8, y + 2.0], [1.15, y + 1.1], [.55, y + .2]]], .6, gold, { d: .03 }) }
/** The belt of an officer: brown leather, 5 cm wide, a plain frame of brass with one prong as its buckle. Its strap over the right shoulder is crossStrap({ hip: 1, m: 'frame', w: 2.6 }). */
export function officerBelt(k, S, { m = 'frame', brass = 'glass', w = 5, y = BELT } = {}) {
  strap(k, folded(S), [[y, 0], [y, PI / 2], [y, PI], [y, 3 * PI / 2], [y, 2 * PI]], w, { m, h: .4, d: .25, seg: 7 }); lay(k, S, y, 0, () => { for (const e of [1, -1]) { k.at(0, e * 3.1, .7, () => k.box(5.4, .8, .6, { m: brass, b: .12 })); k.at(e * 2.3, 0, .7, () => k.box(.8, 6.9, .6, { m: brass, b: .12 })) } k.at(-.2, 0, 1.0, () => k.box(4.2, .6, .4, { m: brass, b: .1 })); k.at(7, 0, .5, () => k.box(1.5, w + .8, .5, { m, b: .15 })) }, { off: .5 })
}
/** The holster of the Beretta 34: a pouch of leather as wide as the pistol with its butt to the front, a large flap over it that is cut round behind, a narrow strap through a ring that shuts it, and on the edge of the barrel a sleeve for a second magazine. For the left hip. m: brown for officers, grey-green for the ranks. */
export function holster34(k, { m = 'frame', steel = 'metal' } = {}) {
  k.at(0, 1.4, 0, () => {
    k.at(-.6, 1.4, .3, () => k.box(4.2, 5.4, .5, { m, b: .1 })); flat(k, [[-7.7, 0], [7.7, 0], [6.9, -6], [6.5, -9.4], [6.3, -18.8], [1.3, -18.4], [1.1, -17], [-.4, -13.8], [-3.9, -9.6], [-7.6, -8.3]], .4, 3.1, m, .8)
    flat(k, [[1.9, -11], [6.5, -11], [6.3, -17.2], [2.1, -17.2]], 3, 2.0, m, .6); flat(k, [[-8, .5], [8.1, .5], [8.1, -3.4], [7.1, -7.8], [5.2, -10.6], [2.8, -11.8], [.2, -11.4], [-1.8, -10.2], [-4, -8.9], [-7.9, -7.8]], 3.3, 1.5, m, .55); k.at(0, .4, 2.3, () => k.box(15.9, .9, 4.6, { m, b: .35 }))
    flat(k, [[-1.6, -2], [0, -2], [0, -11.8], [-.8, -12.8], [-1.6, -11.8]], 4.8, .4, m, .1); wire(k, [[-2.2, -7.2, 4.95], [.6, -7.2, 4.95], [.6, -8.1, 4.95], [-2.2, -8.1, 4.95], [-2.2, -7.2, 4.95]], .22, steel, 1, 4)
  })
}
/** The breeches of an officer, with two bands of black cloth down the outer seam and a line in the colour of his arm between them, in tall black boots. m: the cloth, band, line: the slots of the trim, wide, y: as for breeches() of de-officers.js, out of which they are cut. */
export const officerBreeches = ({ m = 'main', band: dark = 'ink', line = 'glass', boot = 'metal', wide = .2, y = .3 } = {}) => {
  const T = ridingBreeches({ m, boot, wide, y }); return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s), F = folded(S), Y = [.2, -.3, -.8, -1.3, -a, -a - .22]; for (const e of [-1, 1]) strap(k, F, Y.map(y => [y, PI / 2 + e * .14]), 1.9, { m: dark, h: .2, d: .35, seg: 3, id: 67 }); strap(k, F, Y.map(y => [y, PI / 2]), .8, { m: line, h: .25, d: .42, seg: 3, id: 67 }); return S } }
}

// ================================================================ the paratroopers
/** Corners rounded off: a smooth closed line through points. */
const rounded = (P, n = 3) => P.flatMap((_, i) => Array.from({ length: n }, (_, j) => { const [a, b, c, d] = [-1, 0, 1, 2].map(o => P[(i + o + P.length) % P.length]), f = j / n; return b.map((_, e) => .5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f ** 3)) }))
/** The tent cloth of 1929, out of which smocks and helmet covers were sewn: large soft blots of red-brown (b) and fewer of ochre (g) on grey-green, in centimetres. A print for dyed(), dyedSurf() and dyedShell() of de-dress-special.js. */
export const M29 = { w: 62, h: 58, rain: [], slant: 0, shapes: [
  ['b', [[3, 5], [12, 2], [20, 6], [18, 13], [24, 18], [20, 25], [11, 23], [9, 15], [2, 13]]],
  ['b', [[31, 9], [39, 5], [44, 11], [52, 12], [53, 20], [45, 22], [41, 28], [33, 25], [36, 17]]],
  ['b', [[-5, 31], [5, 29], [9, 35], [18, 37], [17, 45], [8, 47], [5, 53], [-4, 50], [-7, 41]]],
  ['b', [[24, 35], [33, 33], [37, 39], [46, 41], [44, 50], [35, 49], [29, 54], [22, 49], [26, 42]]],
  ['b', [[50, 30], [55, 27], [58, 33], [55, 39], [50, 37]]],
  ['g', [[22, 3], [29, -2], [34, 1], [30, 8], [25, 14], [22, 9]]],
  ['g', [[44, 30], [50, 33], [49, 42], [56, 46], [51, 52], [45, 46], [43, 38]]],
  ['g', [[12, 27], [20, 28], [23, 33], [17, 35], [11, 33]]],
  ['g', [[54, 8], [60, 3], [64, 9], [62, 19], [57, 22], [55, 15]]],
].map(([c, P]) => [c, rounded(P)]) }
/** The print as the helpers take it, in the slots of this man. */
const printed = (ink, move = [0, 0]) => ({ pat: M29, ink, rain: null, move })
/**
 * The helmet of the paratroopers, 1942: a deep bowl without a visor, a thick pad of leather across the forehead, narrow straps in front of and behind the ear that meet at the jaw. cover: { b, g } the slots of the blots on a cover of camouflage cloth in the slot m, or null for the bare steel. pad, strap: their slots, tone: how much darker than the slot, band: the slot of the two strips sewn around the cover for twigs, or null.
 */
export function m42Para(k, { m = 'main', cover: ink = { b: 'frame', g: 'trim' }, pad = 'metal', strap: st = 'metal', tone = 0, band: sewnOn = null, buckle = 'metal', tilt = .02, id = 72, dress } = {}) {
  let H; cm(k, () => {
    const full = ink ? .35 : 0, wob = a => (ink ? .22 * Math.sin(a * 5 + .7) + .14 * Math.sin(a * 9) : 0)
    H = shell(k, { top: 29.9 + full, e: 2.1, z: -.7, tilt, m, id, bend: 1.2, bead: .7, size: a => [round(19.4, 19.0, 18.4, 18.0, 17.8)(a), round(12.1, 11.7, 10.9, 11.7, 12.3)(a) + full + wob(a)], rim: a => [round(17.4, 16.0, 14.1, 12.9, 12.6)(a), ink ? -.1 - wob(a) * .6 : .35] })
    if (ink) {
      dyedShell(k, H, { ...printed(ink, [9, 4]), by: .8 }, { id })
      // the cloth is gathered over the rim and creased on the crown
      for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI + .1; if (Math.cos(a) > .8) continue; hair(k, H, [[a, .99], [a + .05 * Math.sin(i * 4), .9 - .05 * (i % 3)]], .14) } for (const [a, b, t] of [[-1.2, .3, .5], [.5, 1.9, .42], [2.2, 3.5, .52], [-2.6, -1.6, .44]]) hair(k, H, [[a, t], [(a + b) / 2, t - .05], [b, t + .05]], .12)
      if (sewnOn) for (const t of [.56, .8]) for (let i = 0; i < 9; i++) overHelmet(k, H, [[i / 9 * 2 * PI + .06, t], [(i + .5) / 9 * 2 * PI, t], [(i + 1) / 9 * 2 * PI - .06, t]], 1.6, { m: sewnOn, d: .2, h: .25, seg: 2 })
    } else for (const a of [-.62, .62, -2.3, 2.3]) onHelmet(k, H, a, .8, () => { k.lathe([[.9, 0], [.8, .3], [.35, .42]], { axis: 'z', n: 8, m }); k.lathe([[.35, .43], [0, .44]], { axis: 'z', n: 6, m: 'ink' }) })
    // the pad across the forehead: a roll with a piping above and below
    const A = .84, roll = (p, q) => { const a = lerp(-A, A, q), b = H(a, .97), n = unit([Math.sin(a), 0, Math.cos(a)]), e = Math.min(1, Math.min(q, 1 - q) * 14), t = p * PI * 1.15 - .25; return [b[0] + n[0] * (Math.sin(t) * 1.5 * e - .2), b[1] + .5 + Math.cos(t) * 1.5 * e, b[2] + n[2] * (Math.sin(t) * 1.5 * e - .2)] }
    const dark = (slot, fn) => (tone ? toned(k, { [slot]: [slot, tone] }, fn) : fn()); dark(pad, () => surf(k, roll, { m: pad, ps: 5, qs: 14, id: 75 }))
    dress?.(k, H); if (!st) return
    // the rear strap comes down behind the ear, goes round below its lobe and is riveted to the front one at the jaw
    dark(st, () => {
      chinStrap(k, { m: st, y: 14.2, z: .4, x: 8.7, w: 1.4, buckle, at: .55 }); const ray = headRay(k), W = [[13.4, -5.6, 9.9], [11.4, -5.3, 9.3], [9.2, -4.6, 8.5], [7.3, -2.9, 7.4], [6.3, -.4, 6.9], [6.2, 2.4, 6.9], [6.5, 4.6, 7.4]]
      k.mirror(() => { const L = Array.from({ length: 13 }, (_, i) => { const t = i / 12, [y, z, far] = smooth(W, t), x = Math.sqrt(Math.max(1, far * far - z * z)), d = unit([x, 0, z]), r = Math.max(far * soft(1.9 - t * 1.6), ray([0, y, 0], d) + .15 + .45 * soft(t * 4 - 2.9)); return [[d[0] * r, y, d[2] * r], d] }); ribbon(k, L, 1.3, .3, { m: st, id: 76 }); const [p, d] = L[11]; flexTo(k, p.map((x, i) => x + d[i] * .3), unit(cross([0, 1, 0], d)), cross(d, unit(cross([0, 1, 0], d))), d, () => pale(k, () => k.lathe([[.42, 0], [.3, .25], [0, .3]], { axis: 'z', n: 7, m: buckle }))) })
    })
  }); return H
}
/** A thin line of the pen on a helmet. */
const hair = (k, H, pts, w) => free(k, 'ink', () => { const N = (pts.length - 1) * 3, P = Array.from({ length: N + 1 }, (_, i) => { const [a, t] = smooth(pts, i / N), n = H.normal(a, t), p = H(a, Math.min(.995, t)); return [p.map((x, j) => x + n[j] * .16), n, Math.sin(Math.PI * clamp(i / N * .8 + .1, 0, 1))] }); for (let i = 0; i < N; i++) { const [p, n, f] = P[i], [q, m, g] = P[i + 1], s = unit(cross(n, sub(q, p))), e = (o, h) => o.map((x, j) => x + s[j] * h); facing(k, e(p, w * f / 2), e(q, w * g / 2), e(q, -w * g / 2), e(p, -w * f / 2), n, [n, m, m, n]) } })
/**
 * The camouflage smock of the paratroopers, 1942: pulled on over the uniform, closed in front under a fly, drawn in at the waist, down to a hand above the knee, with two large pockets and a strap with a button at each wrist. m, ink: the cloth and the slots of its blots. Out of its open neck comes the collar of the jacket (shirt: its slot) with the blue patches.
 * long: how far it reaches down from the waist, step: [left, right] how far each leg stands forward at the hem. flames: a sign from FLAMES.
 */
export function camoSmock({ m = 'main', ink = { b: 'frame', g: 'trim' }, shirt = 'panel', stud = 'metal', star = 'metal', flames = FLAMES.paratroopers, long = 2.2, fat = .07, step = [.1, -.08] } = {}) {
  const pr = printed(ink), A = sleeves({ m, fat: .035, pr, slim: .045, cuff(k, S, b) { strap(k, S, [[-b + .2, -.5], [-b + .2, .5], [-b + .22, 1.5]], 3, { m, h: .35, d: .1, seg: 3 }); steelButton(k, S, -b + .21, 1.1, { m: stud, r: .8, d: .04 }) } })
  return {
    ...A,
    torso(k) {
      const S = dyed(k, looseTrunk(fat, .05).slice(1), { m, n: 22, seg: 1.5, id: 65, folds: LOOSE }, { ...pr, move: [5, 12] }), low = 1.45
      shirtIn({ m: shirt, tone: null, low, wide: .34, throat: 1.7 })(k, S)
      // the jacket's collar lies out over the smock with its bright blue patches; below it the smock's own collar, wide and flat, a star near each point
      for (const s of [-1, 1]) { patchOnFront(k, S, [[s * .05, low - .02], [s * .2, 1.86], [s * .36, 1.98], [s * .62, 2.08], [s * .86, 1.9], [s * .8, 1.68], [s * .55, 1.6], [s * .28, low + .05]], { m, h: .052 }); lay(k, S, 1.765, sideAt(S, 1.765, s * .67), () => { k.at(0, 0, .2, () => k.box(3.0, 2.2, .3, { m: 'metal', b: .05 })); pale(k, () => flat(k, STAR(1.15), .4, .25, star)) }, { d: .05, turn: s * .2 }) }
      fallCollar(k, S, { m: shirt, h: .045, wide: .5, puff: .03, id: 91, fold: [[.5, 2.2], [.74, 2.31], [1.05, 2.4], [1.4, 2.45], [1.85, 2.48], [2.45, 2.5], [PI, 2.5]], edge: [...onFront(S, [[.35, 1.84], [.48, 1.92], [.62, 2.03]]), [2.14, 1.0], [2.22, 1.5], [2.21, 2.3], [2.16, PI]], more(at) { flame(k, (p, q, d = 0) => at(p, q, .045 + d), { ...flames, star, size: .92, from: flames?.oblong ? [.6, .05] : [.5, .05] }) } })
      // the fly and the seam of the drawn-in waist
      patchOn(k, S, [low - .03, .0], [-.12, .1], { m, h: .035, na: 4, nb: 1 }); pen(k, S, Array.from({ length: 9 }, (_, i) => [.3, i / 8 * 2 * PI]), .016, { even: true, seg: 2, d: .03 }); for (const v of [-1.5, -1.0, -.55, .5, .95, 1.5, 2.3, 4.0]) pen(k, S, [[.5, v], [.42, v + .02], [.34, v]], .02, { seg: 2 }); pen(k, S, [[1.24, -1.1], [1.27, -.5], [1.25, -.14]], .014, { even: true }); pen(k, S, [[1.24, 1.1], [1.27, .5], [1.25, .14]], .014, { even: true }); return S
    },
    pelvis(k) {
      const f = fat, R = [[.0, .02, .88 + f, .63 + f, .55 + f, 2.3], [.06, .02, .95 + f, .7 + f, .61 + f, 2.3], [.14, .02, .97 + f, .72 + f, .65 + f, 2.3], [.5, .01, 1.08 + f, .78 + f, .78 + f, 2.4], [1.0, .02, 1.19 + f, .84 + f, .86 + f, 2.5], [1.5, .03, 1.24 + f, .9 + f, .9 + f, 2.5], [long, .03, 1.28 + f, .95 + f, .94 + f, 2.5]]
      // each half of the hem goes with its leg
      const S = dyedSkirt(k, R, { m, step, long, pr: { ...pr, move: [5, 41] } })
      for (const s of [1, -1]) { patchOn(k, S, [-.62, -1.72], [.34, 1.12].map(a => s * a).sort((a, b) => a - b), { m, h: .06, na: 3, nb: 4 }); patchOn(k, S, [-.55, -.9], [.31, 1.15].map(a => s * a).sort((a, b) => a - b), { m, h: .09, na: 2, nb: 4 }); steelButton(k, S, -.8, s * .73, { m: stud, r: 1.0, d: .1 }) }
      patchOn(k, S, [-.06, -long + .02], [-.11, .09], { m, h: .035, na: 6, nb: 1 }); pen(k, S, [[-.2, PI], [-long * .6, PI], [-long + .02, PI]], .016, { even: true }); return S
    },
  }
}
const LOOSE = [[1.5, 1.25, 1.0, .6, .045, .13, .5], [1.5, -1.25, 1.0, -.6, .045, .13, .5], [.7, 1.35, 1.1, -.35, .045, .12, .5], [.64, -1.35, 1.1, .35, .045, .12, .5], [.3, .8, .9, -.14, .05, .11, .4], [.27, -.9, .9, .14, .05, .11, .4], [.3, 2.4, 1.0, -.25, .05, .12, .5], [.33, -2.4, 1.0, .25, .05, .12, .5], [1.3, 2.2, .9, .5, .04, .12, .5], [1.3, -2.2, .9, -.5, .04, .12, .5]]
/** A flat piece of the smock's cloth on its front. */
const patchOnFront = (k, S, pts, { m, h }) => sewnFlat(k, S, onFront(S, pts), { m, h, size: .3 })
/** A long skirt whose two halves each swing with one leg: rows as for cloth(), step: how far the hem goes forward on the left and on the right. */
function dyedSkirt(k, R, { m, step, long, pr }) { const bend = (x, y, z) => { const t = soft((-y - .2) / (long - .2)), s = soft(x * .8 + .5); return [x, y, z + t * lerp(step[1], step[0], s)] }; let S; flex(k, ([x, y, z]) => bend(x, y, z), () => { S = dyed(k, R, { m, n: 24, seg: 1.5, id: 65, folds: [[-.5, .9, .8, .1, .05, .12, .5], [-.55, -.9, .8, -.1, .05, .12, .5], [-1.1, 2.4, .9, .2, .05, .14, .5], [-1.2, -2.4, .9, -.2, .05, .14, .5], [-1.5, .1, .6, .5, .04, .14, .3], [-1.6, PI, .8, .3, .05, .14, .4]] }, pr) }, null, .5)
  const put = f => Object.assign((u, v, d) => bend(...f(u, v, d)), { to: S.to, y: S.y, at: S.at, axes: S.axes, n: S.n, print: S.print, wide: S.wide, lumps: S.lumps }); const T = put(S); T.out = (u, v, d) => bend(...S.out(u, v, d)); T.normal = (u, v) => S.normal(u, v); return T }
/** The long loose trousers of the paratroopers, bunched into high laced boots, with the quilted pads tied over both knees. m: the cloth, pad: the slot of the knee pads or null, shoe: the boots, shoeTone: how much darker than that slot, y: where the boots begin below the knee. */
export const jumpTrousers = ({ m = 'panel', pad = 'panel', tape = pad, shoe = 'accent', shoeTone = .35, lace = 'ink', y = 1.5, fat = .1 } = {}) => {
  const B = jumpBoots2({ m: shoe, y, lace }), way = (k, fn, e = 1) => toned(k, { [shoe]: [shoe, shoeTone * e] }, fn), T = trousers({ m, fat, to: y + .06, puff: .16, wear: Object.assign((k, ...a) => way(k, () => B(k, ...a), .3), { foot: k => way(k, () => B.foot(k), .3), boots: B.boots }), boots: { m: shoe, lace } })
  return { ...T, boot: k => way(k, () => T.boot(k)), shin(k, b, s) {
    T.shin(k, b, s); if (!pad) return
    // five soft rolls one below the other, in front and at both sides of the knee; two tapes behind it
    const at = (p, q, d = 0) => { const a = lerp(-1.75, 1.75, q), y0 = lerp(.5, -.5, p), c = Math.cos(a), e = Math.min(1, Math.min(q, 1 - q) * 9) ** .5, n = Math.abs(Math.sin(p * 5 * PI)) ** .6, r = lerp(.46, .57, e) + .055 * n * e + d; return [Math.sin(a) * r * 1.03, y0 * (1 - .1 * (1 - e)), .04 + c * r * (c > 0 ? 1.03 : .95) + (y0 > 0 ? -.06 * y0 : .02 * y0)] }
    surf(k, (p, q) => at(p, q), { m: pad, ps: 20, qs: [0, .015, .04, .08, .15, .25, .37, .5, .63, .75, .85, .92, .96, .985, 1], id: 68 }); for (const p of [0, 1]) surf(k, (u, q) => { const g = at(p, q), e = lerp(.8, 1, p ? 1 - u : u); return [g[0] * e, g[1], .04 + (g[2] - .04) * e] }, { m: pad, ps: 1, qs: 14, id: 68 })
    for (const y1 of [.24, -.3]) ribbon(k, Array.from({ length: 7 }, (_, i) => { const a = lerp(1.55, 2 * PI - 1.55, i / 6), r = y1 > 0 ? .645 : .62; return [[Math.sin(a) * r, y1, .04 + Math.cos(a) * r * .97], [Math.sin(a), 0, Math.cos(a)]] }), 2 * CM, .3 * CM, { m: tape, under: true })
  } }
}
/**
 * The magazine vest of the paratroopers that they named after the samurai: a front of canvas with five long flat pockets one above the other, each for a magazine of the Beretta and shut at his right by a leather tab, under them six small pouches for hand grenades; five more pockets on the back. Proved by photographs for 1943 and 1944, not for Africa. Give it in chest(k, S), without belt pouches. m: canvas, tab: leather.
 */
export function samurai(k, S, { m = 'trim', tab = 'frame', stud = 'metal', back = true } = {}) {
  const W = .74, rows = [0, 1, 2, 3, 4].map(i => 1.84 - i * .285), F = folded(S), plate = c => cover(k, F, { u: [S.to(1.93), S.to(.02)], v: [() => c - W - .08, () => c + W + .08], h: .06, m, b: .02, na: 7, nb: 7, sink: .03, worn: false })
  for (const c of back ? [0, PI] : [0]) { plate(c); for (const y of rows) { cover(k, F, { u: [S.to(y), S.to(y - .255)], v: [() => c - W, () => c + W], h: .2, m, b: .05, na: 3, nb: 9, sink: .03, worn: false }); const e = c - W + .13; strap(k, F, [[y - .125, e - .1], [y - .125, e + .02], [y - .125, e + .16]], 1.9, { m: tab, h: .3, d: 3.3, seg: 2 }); steelButton(k, F, y - .125, e + .1, { m: stud, r: .6, d: .21 }) } }
  for (let i = 0; i < 6; i++) { const v = -W + (i + .5) * W / 3; cover(k, F, { u: [S.to(.38), S.to(.04)], v: [() => v - .115, () => v + .115], h: .3, m, b: .06, na: 2, nb: 2, sink: .03, worn: false }); strap(k, F, [[.4, v], [.27, v], [.16, v]], 1.2, { m: tab, h: .25, d: 5.0, seg: 2 }) }
  // it hangs on two wide straps and is tied at the sides
  for (const s of [1, -1]) { overShoulder(k, S, [[1.84, s * .56], { x: s * .58, z: .3 }, { x: s * .6, z: -.02 }, { x: s * .58, z: -.34 }, [1.84, s * 2.6]], 4.2, { m, h: .4, d: 1.1 }); for (const y of [.35, 1.05]) strap(k, F, [[y, s * (W + .05)], [y, s * PI / 2], [y, s * (PI - W - .05)]], 2, { m, h: .3, d: .6, seg: 3 }) }
}
/** The fighting knife of the paratroopers, upright on the belt: a grip of dark wood, a short guard, a black sheath. */
export const paraDagger = (k, { grip = 'frame', steel = 'metal' } = {}) => { k.at(0, 0, 1.1, () => { k.lathe([[0, 15.4], [1.2, 15], [1.45, 13.4], [1.15, 10.4], [1.35, 7], [1.1, 4.4], [1.2, 4]], { n: 9, m: grip, soft: true }); k.at(0, 3.4, 0, () => k.box(6.4, .8, 1.7, { m: steel, b: .2 })); k.loft([[-17, .25, .25], [-15, 1.0, .5], [-4, 1.6, .75], [2.9, 1.65, .8]].map(([y, a, b]) => ({ y, p: rect(a * 2, b * 2, .3) })), { m: steel }) }); k.at(0, -1, .5, () => k.box(4, 7, .7, { m: steel, b: .2 })) }
/** The canvas pouch for the magazines of the Beretta: a tall flat box with a rounded lid; on the lid an oval leather boss and the tab with its strap and stud, as on the museum figure of El Alamein. */
export const mabPouch = (k, { m = 'panel', tab = 'metal' } = {}) => { crate(k, 15, 25, 4.6, m, { y: 6, r: .8, low: 1.06 }); flat(k, [[-7.8, 6.5], [7.8, 6.5], [7.6, -3], [5.6, -5.4], [-5.6, -5.4], [-7.6, -3]], 4.6, .6, m, .15); k.at(0, 6.2, 2.4, () => k.box(15.6, .9, 5.2, { m, b: .3 })); const oval = f => disc(1, 12).map(([x, y]) => [x * 1.7 * f, 2.2 + y * 2.5 * f]); flat(k, oval(1), 5.1, .4, tab, .1); flat(k, oval(.68), 5.5, .5, tab, .25); flat(k, [[-2.5, -5.6], [-2.5, -3], [-1.8, -1.7], [-.7, -1.1], [.7, -1.1], [1.8, -1.7], [2.5, -3], [2.5, -5.6], [1, -5.6], [1, -9.4], [-1, -9.4], [-1, -5.6]], 5.1, .5, tab, .1); pale(k, () => { k.at(0, -8, 5.6, () => k.lathe([[.6, 0], [.6, .4], [.35, .7], [0, .75]], { axis: 'z', n: 7, m: 'metal', soft: true })); k.at(0, -4.4, 5.7, () => k.box(2.8, .35, .3, { m: 'metal' })) }) }
