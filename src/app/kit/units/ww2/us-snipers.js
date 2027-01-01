// US snipers. Also the scoped M1903A4, burlap for a helmet net, and the scarf of net, for whoever wears them.
import { cloth, gear, pen, ribbon, soldier } from './people.js'
import { form, hide } from '../../beasts.js'
import { fin, unit } from '../../forms.js'
import { canteen, cartridgeBelt, clothCover, fieldFace, firstAid, helmetM1, woolShirt, woolTrousers } from './us-dress.js'

export const models = {}
const PI = Math.PI

/** Strips of burlap tied into the net of a helmet H, their ends hanging: give it to a helmet as dress. m: their slots by turns, list: [angle, t from the crown (0) to the rim (1), length]. */
export const burlap = (k, H, { m = ['trim', 'rubber', 'trim', 'panel'], w = 3.4, list = RAGS } = {}) => list.forEach(([a, t, l], i) => {
  const p = H(a, t), n = H.normal(a, t), o = [Math.sin(a), 0, Math.cos(a)], s = [o[2], 0, -o[0]], lean = i % 2 ? .35 : -.3, f = unit([n[0], n[1] * .4, n[2]])
  ribbon(k, [[.3, 0, 0], [1.5, .5, .2], [2.1, .1, .5], [1.9, -.45, .8], [2.5, -1, 1]].map(([out, up, q]) => [p.map((x, j) => x + n[j] * out * .7 + o[j] * out * .35 + (j === 1 ? up * l : 0) + s[j] * lean * q * l), f]), w, .4, { m: m[i % m.length] })
})
const RAGS = [[-.25, .34, 4.4], [.35, .5, 4.6], [-.75, .62, 5], [.95, .7, 4.8], [-1.2, .36, 5], [1.4, .5, 6], [-1.65, .74, 7.2], [1.95, .78, 7.4], [-2.2, .42, 5.4], [2.5, .5, 5.6], [-2.7, .78, 7.4], [3.1, .4, 5], [.1, .8, 3.4], [-.5, .12, 4.4], [2.2, .14, 4.6]]
/** A scarf of net and burlap wound around the neck, its end on the breast. Draw it in torso or chest. */
export const netScarf = (k, { m = 'rubber' } = {}) => { const S = cloth(k, [[-2.86, .1, .4, .42, .42, 2], [-2.76, .1, .52, .54, .52, 2], [-2.6, .09, .6, .63, .6, 2], [-2.42, .06, .66, .7, .62, 2], [-2.3, .04, .62, .64, .56, 2]], { m, n: 14, seg: 1.5, folds: [[2.66, .4, 1.4, .1, .05, .06], [2.5, -.8, 1.3, -.14, .05, .06], [2.6, PI, 1.4, .08, .05, .06]] }); for (let i = 0; i < 5; i++) pen(k, S, [[2.72, i * 1.25], [2.4, i * 1.25 + .5]], .035); hide(k, form([[.18, 2.34, .62, .2, .1, .1], [.2, 2.1, .74, .26, .12, .1], [.24, 1.75, .8, .3, .1, .1], [.26, 1.4, .84, .28, .07, .07]].map(([x, y, z, w, f, b]) => [x, y, z, w, f, b, 3]), [0, 0, 1]), { m, n: 8, seg: 1 }) }

/** The M1903A4: a slim bolt rifle with wood almost to the muzzle, a hand guard that begins right at the action, one band, no sights at all, the bolt bent down, a pistol grip in the stock, and a long thin scope low over the action. rag: the slot of a burlap strip wound around its fore end, null for none. */
export const m1903a4 = { len: 109, butt: [0, -9.6, -35], finger: [-.3, -7.6, .5], grip: { at: [0, -6.8, -8.6], bar: [0, .76, .65], thick: 2.1, wood: { at: [0, -6.1, -8.6], dir: [0, .2, .98], w: 1.9, h: 3.1 } }, grip2: { at: [0, -1.4, 29], thick: 2.3, wood: { at: [0, -1.1, 29], dir: [0, .02, 1], w: 2.1, h: 2.95 } }, muzzle: 73, draw(k, { strap: st = 'frame', rag = 'trim' } = {}) {
  const m = 'metal', wood = (rows, slot = 'frame') => hide(k, form(rows.map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 2.7])), { m: slot, n: 12, seg: 1 }), turn = (prof, slot = m, n = 10) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: .15 }))
  wood([[-34.6, -4, -15.8, 1.9], [-33, -3.7, -15.7, 2.2], [-26, -3.2, -13.6, 2.2], [-19, -2.8, -11.2, 2.05], [-12.4, -2.7, -9.6, 1.95], [-9.4, -3.1, -9.8, 1.9], [-6, -2.6, -7, 1.95], [-1, -1.6, -6.2, 2.25], [8, -.6, -6.4, 2.35], [15, 0, -4.8, 2.3], [26, .2, -4.1, 2.2], [40, .1, -3.4, 2.0], [60, 0, -2.6, 1.75]]); fin(k, [[-35.4, -3.8], [-34.2, -3.8], [-34.2, -16], [-35.4, -16.2]], 4.2, { m, b: .3 })
  fin(k, [[-7, -1.4], [-6, .6], [13, 1.3], [13, -1], [-4, -2.4]], 3, { m, b: .4 }); box(-.5, 1.1, 5, 1.8, .7, 6, 'ink'); k.tube([[-1.2, .3, -3.4], [-3.4, -.6, -3.4], [-4.1, -3.6, -4.4]], .52, { m, n: 5, step: 1 }); k.at(-4.2, -4.1, -4.6, () => k.lathe([[0, -1.1], [.95, -.4], [.95, .5], [0, 1.1]], { n: 7, m, soft: true }))
  wood([[13.4, 1.9, -.6, 1.9], [24, 1.85, -.7, 1.85], [40, 1.6, -.8, 1.7], [60, 1.3, -.9, 1.5]]); for (const [z, r] of [[38, 2.15], [58.6, 1.95]]) k.at(0, -.8, z, () => k.box(r * 2, 5 - (z > 50 ? .8 : 0), 1.9, { m, b: .5 })); turn([[1, 60], [1, 73], [.5, 73], [.5, 72], [0, 72]], m, 9); turn([[1, 68.6], [1.35, 68.8], [1.35, 70.8], [1, 71]], m, 9); box(0, -3.4, 60, 1.2, 1.8, 2.4)
  k.tube([[0, -6.2, -3.8], [0, -9.2, -2.8], [0, -9.6, 1.6], [0, -8.6, 4], [0, -6.2, 5]], .42, { m, n: 5, step: 1 }); k.tube([[0, -6.2, 0], [0, -8.6, .8]], .4, { m, n: 5, step: 1 })
  // the scope: long and thin, a block with two knobs in its middle, on one low base with two rings
  box(0, 2.2, 2, 1.8, 1.2, 17); k.at(0, 4.7, 0, () => { turn([[0, -13], [1.45, -13], [1.45, -8.4], [1.1, -7.6], [1.1, 12], [1.35, 12.6], [1.35, 17], [0, 17]]); k.at(0, 0, 17.05, () => turn([[1.05, 0], [0, .1]], 'ink')); for (const z of [-5, 9]) { box(0, -1.2, z, 1.7, 2.6, 2.2); turn([[1.1, z - 1.1], [1.6, z - 1], [1.6, z + 1], [1.1, z + 1.1]]) } box(0, 0, 2.4, 2.7, 2.7, 3.4); k.at(0, 1.3, 2.4, () => k.lathe([[1, 0], [1, 1.3], [0, 1.5]], { n: 7, m })); k.at(-1.3, 0, 2.4, () => k.lathe([[0, -1.5], [1, -1.3], [1, 0]], { axis: 'x', n: 7, m })) })
  if (rag) { wood([[43.4, 1.9, -3.6, 2.1], [44.4, 2.3, -4, 2.5], [54, 2, -3.7, 2.35], [55, 1.6, -3.2, 2]], rag); for (const z of [46.6, 49.4, 52.2]) k.at(0, -.9, z, () => k.box(5, 6.3, .45, { m: 'ink', b: 0 }), [.3, 0, 0]); fin(k, [[44, -3.6], [47, -3.8], [46.4, -9], [44.8, -7.4], [43.4, -9.6]], 1.2, { m: rag, b: .1 }) }
  if (st) k.tube([[-1.4, -14.4, -27], [-1.4, -15.4, -14], [-1.4, -13.4, 4], [-1.4, -9, 22], [-1.2, -4.2, 37]], .85, { m: st, n: 4, step: 2 })
} }

// A sniper of the 36th Infantry Division near Velletri, Italy, May 1944, who takes aim over a wall: no jacket in the warm weather, the wool shirt tucked into brown wool trousers, canvas leggings, the belt with ten pockets, field glasses. His helmet has a cover he cut from printed cloth. The M1903A4 at his eye: slim, no sights, a long thin scope low over the action, a leather sling.
models['us-inf-sniper-m1903a4'] = {
  family: 'us-snipers', real: true,
  paint: { main: '#8c8056', panel: '#5e5037', trim: '#a8986b', frame: '#5e3d2b', metal: '#454849', rubber: '#6b6a48', glow: '#ffffff', accent: '#cf9a74', ink: '#15120f', glass: '#d9dfe0' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.71, 1.94, .36], rot: [.03, .1, .05], right: [-.94, -.33, -.06], left: [.18, -.98, .12], palm: [-.51, -.69, .51], palm2: [-.72, -.68, .14] }, bones: { foot: [.66, .98, -.9], waist: 5.95, hip: [.54, 5.06], chest: .75, bow: .06, headZ: .35, neck: 2.26 }, look: .08,
    gun: { ...m1903a4, grip: { ...m1903a4.grip, bar: [-.53, .72, .45], fixed: true }, grip2: { at: [0, -1.8, 21], bar: [.44, -.29, .85], thick: 2.4, fixed: true, wood: { at: [0, -1.3, 21], dir: [0, .04, 1], w: 2.25, h: 3.15 } } }, gunOptions: { rag: null }, coat: woolShirt(), legs: woolTrousers(),
    head: k => k.at(-.1, 0, 0, () => { fieldFace(k, { who: 'b', stubble: 1 }); helmetM1(k, { strap: null, leather: null, dress: clothCover }) }, [.3, 0, .33]),
    belt(k, S) { cartridgeBelt(k, S); canteen(k, S); firstAid(k, S) },
    chest: (k, S) => gear.binoculars(k, S, { y: 1.05, web: 'frame' }),
  }),
}
