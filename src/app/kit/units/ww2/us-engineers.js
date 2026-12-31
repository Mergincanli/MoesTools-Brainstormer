// US engineers. Also the M3 submachine gun, the axe, the tool bag and the white castle, for whoever carries them.
import { fin } from '../../forms.js'
import { sack, soldier } from './people.js'
import { canteen, chargeBag, cutterPouch, fieldFace, firstAid, handAxe, hbtJacket, hbtTrousers, helmetM1, painted, pistolBelt, slingStrap, smgCase } from './us-dress.js'

export const models = {}
const PI = Math.PI

export { hbtJacket as workJacket, hbtTrousers as workTrousers }
/** The M3 submachine gun, the grease gun: a plain round tube with a lid over its port, a nut and a short thin barrel in front, a crank at the right, a stock bent from one wire, and a very long straight magazine far in front of the trigger. */
export const greaseGun = { len: 75, butt: [0, -4, -34], grip: { at: [0, -8.6, -6.2], bar: [0, .95, .3], thick: 1.8 }, grip2: { at: [0, -9.6, 15.4], bar: [0, 1, 0], thick: 2.2, back: [1, -.1, 0], pole: [.7, -.9, -.2] }, muzzle: 41, draw(k, { strap: st = 'trim', stock = 'out' } = {}) {
  const m = 'metal', turn = (prof, n = 14, slot = m) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m, rot) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: .15 }), rot)
  turn([[0, -10.4], [2.6, -10.4], [2.9, -9.8], [2.9, 19.4], [2.5, 20], [2.5, 21], [3.1, 21.2], [3.1, 23.4], [1.9, 24], [1.9, 26.4], [1.1, 26.8]]); turn([[1.1, 26], [1.1, 41], [.6, 41], [.6, 40], [0, 40]], 9)
  fin(k, [[-9, -2.2], [19, -2.2], [19, -5.4], [11, -5.4], [7, -4.4], [-9, -4.6]], 3.4, { m, b: .4 }); fin(k, [[-8.6, -4], [-3.8, -4], [-6.4, -14.8], [-11.2, -14.6]], 3.2, { m, b: .7 }); fin(k, [[13, -4.8], [18, -4.8], [18, -8.4], [13, -8.4]], 3.6, { m, b: .3 }); fin(k, [[13.4, -8], [17.6, -8], [17.6, -30], [13.4, -30]], 2.8, { m, b: .3 })
  // the lid over the port, the sights, the crank
  box(-.8, 2.7, 9.6, 4, 1, 9.6); box(-2.75, 1.3, 9.6, .7, 2.2, 9.2); box(0, 3.6, -8, 1.3, 1.7, 1.6); box(0, 3.4, 18, .9, 1.7, 2.4); k.at(-3, -3, 7, () => k.lathe([[1.9, 0], [1.9, -.8], [0, -1]].reverse().map(([r, y]) => [r, y]), { axis: 'x', n: 9, m })); k.tube([[-3.6, -3, 7], [-3.8, -5.6, 5], [-5.4, -6.4, 4]], .55, { m, n: 5, step: 1 })
  k.tube([[0, -4.6, -3], [0, -8, -2], [0, -8.2, 3], [0, -5, 6]], .42, { m, n: 5, step: 1 }); k.tube([[0, -4.6, 0], [0, -6.8, .7]], .4, { m, n: 5, step: 1 })
  // the stock, one bent wire, drawn out or pushed in
  const q = stock === 'in' ? 21 : 0; k.tube([[2.2, -1.6, -6 + q], [2.2, -1.6, -29 + q], [2.1, -2.6, -33.4 + q], [2, -11, -34.2 + q], [1.2, -13, -34.2 + q], [-1.2, -13, -34.2 + q], [-2, -11, -34.2 + q], [-2.1, -2.6, -33.4 + q], [-2.2, -1.6, -29 + q], [-2.2, -1.6, -6 + q]].map(([x, y, z]) => [x * (q ? 1.42 : 1), y, z]), .6, { m, n: 5, step: 1 }); if (st) k.tube([[2.6, -1, -8], [3, -13, 0], [3, -14, 12], [2.6, -1.8, 22]], .75, { m: st, n: 4, step: 2 })
} }
/** The white castle with three towers, the sign of the engineers, painted flat and small on a helmet H at the angle a and the height t: give it to helmetM1 as dress. w: how wide, in centimetres. */
export const castle = (k, H, { m = 'glass', a = 0, t = .55, w = 5.4, id = 72 } = {}) => { const B = painted(k, H, a, t, id), s = w / 5.4, q = P => P.map(([x, y]) => [x * s, y * s]); B.area(q([[-2.7, -1.7], [2.7, -1.7], [2.7, .7], [-2.7, .7]]), m, .02); for (const [x, y, b] of [[-2.05, 1.7, .72], [0, 1.45, .62], [2.05, 1.7, .72]]) B.area(q([[x - b, .6], [x + b, .6], [x + b, y], [x - b, y]]), m, .02); B.area(q([[-.6, -1.7], [.6, -1.7], [.6, -.75], [0, -.2], [-.6, -.75]]), 'rubber', .1) }
/** A felling axe in centimetres, 88 long: its head at y = 0, the edge to +X, the bent handle down. */
export const axe = (k, { m = 'metal', wood = 'frame' } = {}) => {
  k.at(0, 0, -1.6, () => k.at(0, 0, 0, () => k.plate([[-4.2, -4], [3, -3.6], [9.6, -7], [11.4, 0], [9.6, 7], [3, 3.6], [-4.2, 4]].map(([x, y]) => [x, -y]), 3.2, { m, b: .8 }), [PI / 2, 0, 0])); k.tube([[0, 5.4, 0], [0, -12, 0], [-.6, -40, 0], [.8, -66, 0], [-1.6, -82, 0]], 1.65, { m: wood, n: 7, step: 2 })
}
/** A canvas tool bag with a hammer and a saw handle looking out of it. */
export const toolBag = (k, { m = 'trim', wood = 'frame', steel = 'metal' } = {}) => { k.at(-5, 0, 5, () => { k.lathe([[1.5, -8], [1.4, 7]], { n: 7, m: wood }); k.at(0, 8.6, 0, () => k.box(11, 3.4, 3.4, { m: steel, b: .5 })) }, [0, 0, .16]); k.at(7, 0, 5, () => k.at(0, 3, 0, () => k.box(6.4, 9, 2.2, { m: wood, b: .8 })), [0, 0, -.2]); sack(k, 28, 24, 11, { m, e: 6, top: .96, low: .96 }); k.at(0, 0, 5.5, () => k.box(27.4, 1.8, 11.2, { m, b: .5 })); for (const x of [-8, 8]) k.at(x, -11, 11.2, () => k.box(2.6, 21, .8, { m, b: 0 })); k.at(0, -13.6, 11.2, () => k.box(12, 11, 1.4, { m, b: .4 })) }

// A private of an engineer combat battalion in Normandy, July 1944, who blows a way through the hedges: the work suit of herringbone twill over the wool shirt, very large pockets on breast and hips; the white castle on both sides of the helmet, leather gloves, canvas leggings. On the belt the case with the long magazines, wire cutters and a hand axe in their covers, a bag of charges on its sling. The M3 at his hip, a plain tube with a wire stock pushed in, his left hand at the magazine.
models['us-inf-engineer-m3'] = {
  family: 'us-engineers', real: true,
  paint: { main: '#848463', panel: '#b9935f', trim: '#a8986b', frame: '#6b4a31', metal: '#474b4b', rubber: '#4d5238', glow: '#ffffff', accent: '#d6a07c', ink: '#15120f', glass: '#e9e4d2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.84, .5, .8], rot: [.12, .34, 0], right: [-.55, -.5, -1], left: [.7, -1, -.1], palm: [-1, .1, 0] }, bones: { foot: [.72, .85, -.75], bow: .06, headZ: .32 }, look: -.2, glove: 'panel', gauntlet: 3.4,
    gun: greaseGun, gunOptions: { stock: 'in', strap: null }, coat: hbtJacket({ shirt: 'rubber' }), legs: hbtTrousers(),
    head(k) { fieldFace(k, { who: 'b', stubble: .9 }); helmetM1(k, { strap: 'back', dress: (q, H) => { for (const a of [1.5, -1.5]) castle(q, H, { a }) } }) },
    belt(k, S) { pistolBelt(k, S); smgCase(k, S); firstAid(k, S, { at: -.14 }); cutterPouch(k, S); handAxe(k, S); chargeBag(k, S, { at: .28 }); canteen(k, S, { at: .43 }) },
    chest: (k, S) => slingStrap(k, S),
  }),
}
