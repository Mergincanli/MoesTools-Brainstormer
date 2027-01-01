// German tank hunters on foot. Also the rocket launcher with its shield, its rockets and their back frame, for whoever carries them.
import { soldier, cloth, pen, pocket, trousers, wraps, helmets, guns } from './people.js'
import { ShapeUtils, Vector2 } from 'three'
import { lerp, unit } from '../../forms.js'
import { badge, chickenWire, kit, tiredFace, tunic } from './de-dress.js'
import { facing, free, thin } from './de-dress-special.js'

export const models = {}
const PI = Math.PI

/** The rocket of the Panzerschreck in centimetres: 65 long, its middle at 0, the nose up: a fat head like a pear, a thin body, a drum of fins below. m: green steel, tip: the fuse, fins: the drum. */
export const schreckRocket = (k, { m = 'rubber', tip = 'metal', fins = 'metal', n = 8 } = {}) => { k.lathe([[0, -20], [2.5, -20], [2.5, 3], [4.2, 9], [4.4, 12], [4.2, 15], [2.2, 26]], { n, m }); k.lathe([[2.2, 26], [1.7, 27], [1.5, 31], [0, 32.4]], { n, m: tip }); k.lathe([[3.4, -32], [4.4, -32], [4.4, -23], [3.4, -23]], { n: 10, m: fins }); k.lathe([[1.2, -31], [1.2, -19]], { n: 6, m }); k.lathe([[0, -30.4], [3.5, -30.4]].reverse(), { n: 10, m: 'ink' }) }
/** The wooden frame for five rockets, carried on the back: two boards with holes, two rails, leather straps. In centimetres from the middle of its upper edge. n: how many rockets are in it. */
export const rocketFrame = (k, { wood = 'frame', web = 'metal', n = 5, ...o } = {}) => {
  k.mirror(() => k.at(12, -25, 1.6, () => k.box(3.4, 56, 2.2, { m: wood, b: .3 }))); for (const y of [-8, -44]) k.at(0, y, 7.6, () => k.box(31, 2.6, 12.6, { m: wood, b: .3 })); k.at(0, -26, 1.4, () => k.box(24, 5, 1.6, { m: wood, b: .2 }))
  const P = [[-10.2, 11.4], [0, 11.4], [10.2, 11.4], [-5.1, 4.8], [5.1, 4.8]].slice(0, n); for (const [x, z] of P) k.at(x, -19, z, () => schreckRocket(k, o))
}

// The shield in centimetres, seen from behind the launcher: x to his left and y up from the middle of the pipe. Round corners, cut out for the pipe at its right edge, with a window before his eyes.
const round = (C, r, n = 4) => C.flatMap((c, i) => { const N = C.length, w = q => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]); return [(q[0] - c[0]) / d, (q[1] - c[1]) / d] }, a = w(C[(i + N - 1) % N]), b = w(C[(i + 1) % N]), R = c[2] ?? r; return R ? Array.from({ length: n + 1 }, (_, j) => { const t = j / n, u = (1 - t) ** 2, v = t ** 2; return [c[0] + a[0] * R * u + b[0] * R * v, c[1] + a[1] * R * u + b[1] * R * v] }) : [[c[0], c[1]]] })
const EDGE = round([[-5.5, 23, 6], [22.5, 23, 8], [22.5, -19, 8], [-5.5, -19, 6], [-5.5, -5.9, .8], [0, -5.9, 0], [4.1, -4.2, 0], [5.8, 0, 0], [4.1, 4.2, 0], [0, 5.9, 0], [-5.5, 5.9, .8]], 6), PANE = [[9.2, 4.8], [9.2, 12], [15.4, 12], [15.4, 4.8]]
/** The shield of 1944: one steel plate with an open window in a frame, two ribs pressed across it, two clamps on the pipe. m: its paint, b and g: what is sprayed over it. */
export const schreckShield = (k, { m = 'panel', b = 'frame', g = 'rubber', z = 24 } = {}) => {
  const id = k.piece + 1, H = .4, at = ([x, y], e) => [x, y, z + e], V = L => L.map(p => new Vector2(...p)), all = [...EDGE, ...PANE]
  free(k, m, () => {
    for (const t of ShapeUtils.triangulateShape(V(EDGE), [V(PANE)])) for (const s of [1, -1]) facing(k, ...t.map(i => at(all[i], s * H)), [0, 0, s])
    for (const [L, out] of [[EDGE, 1], [PANE, -1]]) L.forEach((p, i) => { const q = L[(i + 1) % L.length], n = [(p[1] - q[1]) * -out, (q[0] - p[0]) * -out, 0], w = L === PANE ? [(p[0] + q[0]) / 2 - 12.3, (p[1] + q[1]) / 2 - 8.4, 0].map(x => -x) : n; facing(k, at(p, H), at(q, H), at(q, -H), w); facing(k, at(p, H), at(q, -H), at(p, -H), w) })
  })
  for (const [c, P] of [[g, [[-5, 12], [2, 13], [5, 17], [3, 22], [-1, 22], [-4.6, 18]]], [b, [[14, -7], [18, -10], [22, -6], [22, 3], [18, 4.6]]], [g, [[1, -18.6], [10, -18.6], [13, -14], [8, -8], [1, -7.4], [-4.6, -10], [-3.6, -16]]]]) if (c) for (const s of [1, -1]) free(k, c, () => { const o = P.reduce((q, p) => [q[0] + p[0] / P.length, q[1] + p[1] / P.length], [0, 0]); P.forEach((p, i) => facing(k, at(o, s * .46), at(p, s * .46), at(P[(i + 1) % P.length], s * .46), [0, 0, s])) }, id)
  // the ribs: low folds of the plate itself, in the same paint
  const C = [12, -3]; for (const [x, y] of [[3.4, 18.6], [20.6, 18.6], [20.4, -14.6], [-1.4, -14.4]]) for (const s of [1, -1]) thin(k, m, .3, () => { const d = unit([x - C[0], y - C[1], 0]), e = [-d[1], d[0]], q = (t, w, h) => [lerp(C[0], x, t) + e[0] * w, lerp(C[1], y, t) + e[1] * w, z + s * h]; for (const o of [1, -1]) { const n = [e[0] * o * .8, e[1] * o * .8, s]; facing(k, q(.04, 0, .8), q(.96, 0, .8), q(1, o, .45), n); facing(k, q(.04, 0, .8), q(1, o, .45), q(0, o, .45), n) } })
  // the frame of the window with its catch, the clamps
  for (const [x, y, w, h] of [[12.3, 12.5, 8.2, 1], [12.3, 4.3, 8.2, 1], [8.7, 8.4, 1, 7.4], [15.9, 8.4, 1, 7.4], [12.3, 13.8, 1.6, 1.8]]) k.at(x, y, z, () => k.box(w, h, 1.7, { m, b: .15 }))
  for (const e of [-1.7, 1.7]) k.at(0, 0, z + e, () => k.lathe([[5, -.7], [5.6, -.6], [5.6, .6], [5, .7]], { axis: 'z', n: 16, m })); for (const y of [6.8, -6.8]) k.at(1.2, y, z - 1.4, () => k.box(3, 2.6, 2.6, { m, b: .3 }))
}
/** The launcher with its shield of steel (from February 1944). b, g: brown and green sprayed over its dark yellow (null: plain). bare: without the shield, as it was in 1943. */
export const schreck = { ...guns.panzerschreck, shoulder: -32, draw(k, { bare = false, b = 'frame', g = 'rubber', ...o } = {}) {
  const tube = k.piece + 1; guns.panzerschreck.draw(k, { ...o, bare: true }); k.at(0, 0, 75.4, () => k.lathe([[4.5, 0], [0, .1]], { axis: 'z', n: 14, m: 'ink' }))
  // sprayed bands around the tube: [colour, from, to, how far they slant]
  for (const [c, z0, z1, q] of [[g, -72, -58, 4], [b, -46, -36, -4], [g, -12, 6, 5], [b, 34, 43, 4], [g, 52, 66, -5]]) if (c) free(k, c, () => { const n = 17, P = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n * 1.7 - .55) * PI, e = Math.sin(i / n * PI) ** .4, m = (z0 + z1) / 2 + q * Math.cos(a * 1.4), h = (z1 - z0) / 2 * e * (1 + .12 * Math.sin(i * 2.4)); return [[m - h, a], [m + h, a]].map(([z, w]) => [[Math.cos(w) * 5.16, Math.sin(w) * 5.16, z], [Math.cos(w), Math.sin(w), 0]]) }); for (let i = 0; i < n; i++) { const [A, B] = P[i], [D, C] = P[i + 1]; k.quad(A[0], D[0], C[0], B[0], [A[1], D[1], C[1], B[1]]) } }, tube)
  if (!bare) schreckShield(k, { b, g })
} }
/** The badge for a tank destroyed by one man alone, on his right upper sleeve: a band of silver braid with a black line at each long edge, a small black tank in its middle. A: the surface of the sleeve. */
export const tankBadge = (k, A, { m = 'glass', dark = 'metal', y = -.7, v = -PI / 2 } = {}) => {
  badge(k, A, y, v, [[-4.4, -1.6], [4.4, -1.6], [4.4, 1.6], [-4.4, 1.6]], m, { d: .022 }); for (const s of [1, -1]) badge(k, A, y, v, [[-4.4, s * 1.25 - .22], [4.4, s * 1.25 - .22], [4.4, s * 1.25 + .22], [-4.4, s * 1.25 + .22]], dark, { d: .032 })
  badge(k, A, y, v, [[-2, -.55], [1.9, -.55], [2.3, -.1], [1.5, .15], [.9, .2], [.8, .62], [-.7, .62], [-.8, .2], [-2.1, .1]], dark, { d: .034 }); badge(k, A, y, v, [[.7, .3], [2.7, .42], [2.7, .56], [.7, .5]], dark, { d: .034 })
}
/** Trousers of reed green drill worn over the blouse: a waistband under the belt, flapped pockets at the hips, a large flapped pocket on each thigh. T: a trousers(), m: its cloth. Gives { legs, pelvis }: pelvis takes the place of the skirt of the coat. */
export const drillTrousers = (T, { m = 'trim', stud = 'metal' } = {}) => ({
  legs: { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); pocket(k, S, [-.78, -1.86], s > 0 ? [-.95, .55] : [-.55, .95], { m, flap: .3, point: 0, stud }); return S } },
  pelvis(k) { const S = cloth(k, [[-.12, .02, .97, .72, .62, 2.3], [.12, .02, 1.0, .75, .66, 2.3], [.55, .01, 1.08, .77, .78, 2.3], [.95, 0, 1.1, .74, .82, 2.3], [1.2, 0, 1.02, .6, .7, 2.2], [1.42, 0, .6, .4, .5, 2]], { m, n: 24, seg: 1.8, id: 63, folds: [[-.5, .7, .8, .3, .05, .11], [-.52, -.7, .8, -.3, .05, .11], [-.9, PI, .9, .1, .05, .12], [-.6, 2.5, .8, .2, .05, .11]] }); pen(k, S, [[-.12, .02], [-.6, .03], [-1.05, .02]], .034, { even: true }); k.mirror(() => pocket(k, S, [-.24, -.62], [.5, 1.1], { m, flap: .9, point: .1, stud })); return S },
})

// A tank destroyer of the panzergrenadiers, France, June 1944: on his right shoulder the stovepipe of 1.64 metres in dark yellow with sprayed brown and green, before his face the steel shield with its small window.
// A helmet in a rough cloth cover under chicken wire, the field blouse of 1943 with one chevron stuffed into wide drill trousers with thigh pockets, high marching boots; on the belt only the pistol, the gas mask tin and the bread bag.
const DRILL = drillTrousers(trousers({ m: 'trim', to: .86, fat: .05, puff: .13, wear: wraps.jackboots({ y: .82 }), boots: { m: 'metal', cap: false, laces: false } }))
const COAT = tunic({ year: 43, rank: 1, piping: 'rubber', eagle: null })
models['de-inf-panzerschreck'] = {
  family: 'de-tank-hunters', real: true,
  paint: { main: '#6c735f', panel: '#c2a35b', trim: '#a4a585', frame: '#74472f', metal: '#38393b', rubber: '#5b6a45', glow: '#ffffff', accent: '#d9a986', ink: '#15120f', glass: '#dfe8e6' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.98, 2.37, .1], rot: [0, .05, 0], right: [-.83, -.97, .55], left: [.43, -1.56, .45] }, gun: { ...schreck, grip: { ...schreck.grip, bar: [-.35, .98, 0], back: [-.7, -.25, .67] }, grip2: { ...schreck.grip2, bar: [.4, 1, -.39], back: [.67, 0, .74], pole: undefined } }, bones: { chest: .487, foot: [.86, 1.1, -.9], waist: 5.7, hip: [.55, 4.8], bow: .06 }, look: .04,
    coat: { ...COAT, upper(k, a, s, b) { const A = COAT.upper(k, a, s, b); if (s < 0) tankBadge(k, A); return A }, pelvis: DRILL.pelvis }, legs: DRILL.legs,
    head(k) { tiredFace(k, { who: 'd', beard: .5 }); helmets.stahlhelm(k, { m: 'trim', id: 72, raw: false, dress: (q, H) => chickenWire(q, H, { m: 'main', w: .24, id: 72 }) }) },
    ...kit({ ammo: 'pistol', straps: false, spade: null, bayonet: false, canvas: 'rubber', felt: 'frame' }),
  }),
}
