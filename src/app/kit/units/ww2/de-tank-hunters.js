// German tank hunters on foot. Also the rocket launcher with its shield, its rockets and their back frame, for whoever carries them.
import { soldier, cloth, pen, pocket, trousers, wraps, helmets, guns } from './people.js'
import { chickenWire, kit, tiredFace, tunic } from './de-dress.js'
import { free } from './de-dress-special.js'

export const models = {}
const PI = Math.PI

/** The rocket of the Panzerschreck in centimetres: 65 long, its middle at 0, the nose up: a fat head like a pear, a thin body, a drum of fins below. m: green steel, tip: the fuse, fins: the drum. */
export const schreckRocket = (k, { m = 'rubber', tip = 'metal', fins = 'metal', n = 8 } = {}) => { k.lathe([[0, -20], [2.5, -20], [2.5, 3], [4.2, 9], [4.4, 12], [4.2, 15], [2.2, 26]], { n, m }); k.lathe([[2.2, 26], [1.7, 27], [1.5, 31], [0, 32.4]], { n, m: tip }); k.lathe([[3.4, -32], [4.4, -32], [4.4, -23], [3.4, -23]], { n: 10, m: fins }); k.lathe([[1.2, -31], [1.2, -19]], { n: 6, m }); k.lathe([[0, -30.4], [3.5, -30.4]].reverse(), { n: 10, m: 'ink' }) }
/** The wooden frame for five rockets, carried on the back: two boards with holes, two rails, leather straps. In centimetres from the middle of its upper edge. n: how many rockets are in it. */
export const rocketFrame = (k, { wood = 'frame', web = 'metal', n = 5, ...o } = {}) => {
  k.mirror(() => k.at(12, -25, 1.6, () => k.box(3.4, 56, 2.2, { m: wood, b: .3 }))); for (const y of [-8, -44]) k.at(0, y, 7.6, () => k.box(31, 2.6, 12.6, { m: wood, b: .3 })); k.at(0, -26, 1.4, () => k.box(24, 5, 1.6, { m: wood, b: .2 }))
  const P = [[-10.2, 11.4], [0, 11.4], [10.2, 11.4], [-5.1, 4.8], [5.1, 4.8]].slice(0, n); for (const [x, z] of P) k.at(x, -19, z, () => schreckRocket(k, o))
}

/** The launcher with its shield of steel (from February 1944): a dark bore, ribs pressed into the shield, a small window before the left eye. b, g: brown and green sprayed over its dark yellow (null: plain). bare: without the shield, as it was in 1943. */
export const schreck = { ...guns.panzerschreck, draw(k, { bare = false, b = 'frame', g = 'rubber', ...o } = {}) {
  const tube = k.piece + 1; guns.panzerschreck.draw(k, { ...o, bare: true }); k.at(0, 0, 76.6, () => k.lathe([[4.7, 0], [0, .1]], { axis: 'z', n: 14, m: 'ink' }))
  // sprayed bands around the tube: [colour, from, to, how far they slant]
  for (const [c, z0, z1, q] of [[g, -72, -58, 4], [b, -46, -36, -4], [g, -12, 6, 5], [b, 34, 43, 4], [g, 52, 66, -5]]) if (c) free(k, c, () => { const n = 17, P = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n * 1.7 - .55) * PI, e = Math.sin(i / n * PI) ** .4, m = (z0 + z1) / 2 + q * Math.cos(a * 1.4), h = (z1 - z0) / 2 * e * (1 + .25 * Math.sin(i * 2.4)); return [[m - h, a], [m + h, a]].map(([z, w]) => [[Math.cos(w) * 5.16, Math.sin(w) * 5.16, z], [Math.cos(w), Math.sin(w), 0]]) }); for (let i = 0; i < n; i++) { const [A, B] = P[i], [D, C] = P[i + 1]; k.quad(A[0], D[0], C[0], B[0], [A[1], D[1], C[1], B[1]]) } }, tube)
  if (bare) return
  const id = k.piece + 1, at = (x, y, z = .5) => [x + 7.6, y + 2, 24 + z]
  k.at(7.6, 2, 24, () => k.plate([[-9.5, -21], [11, -21], [15, -17], [15, 17], [11, 21], [-9.5, 21], [-12.5, 18], [-12.5, 6], [-7.6, 6], [-7.6, -3], [-12.5, -3], [-12.5, -18]], .8, { m: 'panel', b: .2, low: true }), [PI / 2, 0, 0])
  for (const [c, P] of [[g, [[-12, 7], [-4, 7.6], [1, 12], [-1, 18], [-8, 20.4], [-12, 17]]], [b, [[3, -4], [9, -7], [14.4, -4], [14.4, 5], [8, 4]]], [g, [[-9, -20.4], [2, -20.4], [6, -16], [1, -10], [-6, -9], [-12, -14], [-12, -17]]]]) if (c) for (const s of [1, -1]) free(k, c, () => { const m = P.reduce((q, p) => [q[0] + p[0] / P.length, q[1] + p[1] / P.length], [0, 0]); P.forEach((p, i) => { const q = P[(i + 1) % P.length], z = s > 0 ? .98 : -.96, T = [at(...m, z), at(...p, z), at(...q, z)]; s > 0 ? k.tri(...T) : k.tri(T[0], T[2], T[1]) }) }, id)
  k.at(10, 13, 25, () => { k.box(9, 7, .7, { m: 'metal', b: .2 }); k.box(6.6, 4.6, 1, { m: 'ink', b: 0 }) }); k.one(() => { for (const s of [1, -1]) k.at(10.6, -7.6, 24.7, () => k.box(1, 24, .7, { m: 'metal', b: 0 }), [0, 0, s * .72]) })
} }
/** Trousers of reed green drill worn over the blouse: a waistband under the belt, flapped pockets at the hips, a large flapped pocket on each thigh. T: a trousers(), m: its cloth. Gives { legs, pelvis }: pelvis takes the place of the skirt of the coat. */
export const drillTrousers = (T, { m = 'trim', stud = 'metal' } = {}) => ({
  legs: { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); pocket(k, S, [-.78, -1.86], s > 0 ? [-.95, .55] : [-.55, .95], { m, flap: .3, point: 0, stud }); return S } },
  pelvis(k) { const S = cloth(k, [[-.12, .02, .97, .72, .62, 2.3], [.12, .02, 1.0, .75, .66, 2.3], [.55, .01, 1.08, .77, .78, 2.3], [.95, 0, 1.1, .74, .82, 2.3], [1.2, 0, 1.02, .6, .7, 2.2], [1.42, 0, .6, .4, .5, 2]], { m, n: 24, seg: 1.8, id: 65, folds: [[-.5, .7, .8, .3, .05, .11], [-.52, -.7, .8, -.3, .05, .11], [-.9, PI, .9, .1, .05, .12], [-.6, 2.5, .8, .2, .05, .11]] }); pen(k, S, [[-.12, .02], [-.6, .03], [-1.05, .02]], .034, { even: true }); k.mirror(() => pocket(k, S, [-.24, -.62], [.5, 1.1], { m, flap: .9, point: .1, stud })); return S },
})

// A tank destroyer of the panzergrenadiers, France, June 1944: on his right shoulder the stovepipe of 1.64 metres in dark yellow with sprayed brown and green, before his face the steel shield with its small window.
// A helmet in a rough cloth cover under chicken wire, the field blouse of 1943 with one chevron stuffed into wide drill trousers with thigh pockets, high marching boots; on the belt only the pistol, the gas mask tin and the bread bag.
const DRILL = drillTrousers(trousers({ m: 'trim', to: .86, fat: .05, puff: .13, wear: wraps.jackboots({ y: .82 }), boots: { m: 'metal', cap: false, laces: false } }))
models['de-inf-panzerschreck'] = {
  family: 'de-tank-hunters', real: true,
  paint: { main: '#6c735f', panel: '#c2a35b', trim: '#a4a585', frame: '#74472f', metal: '#38393b', rubber: '#5b6a45', glow: '#ffffff', accent: '#d9a986', ink: '#15120f', glass: '#dfe8e6' },
  build: (rig, u) => soldier(rig, u, {
    pose: 'launcher', gun: schreck, bones: { foot: [.86, 1.1, -.9], waist: 5.7, hip: [.55, 4.8], bow: .06 }, look: .04,
    coat: { ...tunic({ year: 43, rank: 1, piping: 'rubber', eagle: null }), pelvis: DRILL.pelvis }, legs: DRILL.legs,
    head(k) { tiredFace(k, { who: 'd', beard: .5 }); helmets.stahlhelm(k, { m: 'trim', raw: false, dress: (q, H) => chickenWire(q, H) }) },
    ...kit({ ammo: 'pistol', straps: false, spade: null, bayonet: false, canvas: 'rubber', felt: 'frame' }),
  }),
}
