// US airborne troops. Also the M1A1 carbine with its folding stock, for whoever carries it. Their jump suit, boots and gear are in us-dress.js.
import { BELT, around, hang, soldier } from './people.js'
import { form, hide } from '../../beasts.js'
import { fin } from '../../forms.js'
import { allAmerican, canteen, carbinePouch, fieldBag, fieldFace, firstAid, helmetM1, jumpJacket, jumpTrousers, mk2, pistolBelt, ropeCoil, shovel1910, sleeveFlag, suspenders, trenchKnife } from './us-dress.js'

export const models = {}
const PI = Math.PI
export { fieldBag, jumpJacket, jumpTrousers, ropeCoil, sleeveFlag }

/** The M1A1 carbine: a wooden pistol grip, a stock of steel wire with a leather pad for the cheek that folds to the side, a small straight magazine, one hand guard and a short bare barrel. */
export const m1a1 = { len: 90, butt: [0, -8.4, -35], grip: { at: [0, -8, -7.4], bar: [0, .92, .39], thick: 1.9 }, grip2: { at: [0, -1.2, 23], thick: 2.3 }, muzzle: 56, draw(k, { strap: st = 'trim' } = {}) {
  const wood = rows => hide(k, form(rows.map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 2.8])), { m: 'frame', n: 10, seg: 1 }), turn = (prof, slot = 'metal', n = 9) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = 'metal') => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: .15 }))
  wood([[-9.4, -1.4, -5.4, 1.7], [-5, -1.4, -5.6, 2.1], [2, -.9, -4.8, 2.2], [14, .2, -4, 2.25], [24, .3, -3.7, 2.15], [34, .3, -3.3, 1.9]]); fin(k, [[-9.6, -3.4], [-4.6, -4.6], [-7.2, -14.6], [-11.6, -14.4], [-10.6, -9]], 3.4, { m: 'frame', b: .8 })
  // the wire stock: two rods, the plate behind, the pad
  k.mirror(() => k.tube([[1.3, -2.4, -9], [1.2, -3.2, -22], [1.1, -4, -34.6]], .55, { m: 'metal', n: 5, step: 1 })); k.mirror(() => k.tube([[1.2, -8.8, -9.8], [1.1, -8, -14], [1.1, -5, -26]], .5, { m: 'metal', n: 5, step: 1 })); fin(k, [[-35.6, -2.6], [-34, -2.8], [-34.4, -9], [-34, -15], [-35.6, -15.2], [-36.2, -9]], 3.2, { m: 'metal', b: .3 }); fin(k, [[-28, -1.6], [-15, -1.2], [-15, -4.6], [-20, -6], [-28, -5.4]], 2.9, { m: 'frame', b: .6 })
  fin(k, [[-6, -1.4], [-4.6, .9], [0, 1.7], [13.4, 1.8], [13.4, -.8], [-5, -2]], 3.1, { m: 'metal', b: .4 }); box(0, 2.6, -2.4, 2.4, 1.8, 2.2); box(-2.4, -.3, 13, .9, 1.2, 14); box(-.4, 1.8, 7, 2, .4, 7, 'ink')
  wood([[13.4, 2, -.6, 1.95], [24, 1.95, -.8, 1.95], [33.4, 1.85, -1, 1.85]]); turn([[2, 33.4], [2.4, 33.6], [2.4, 36], [1.4, 36.6]]); turn([[1, 33], [1, 56], [.5, 56], [.5, 55], [0, 55]]); box(0, 1.8, 53.4, .9, 2.6, 2.2); k.tube([[0, -4.6, -3.6], [0, -7.6, -2.4], [0, -7.8, 2], [0, -4.4, 4]], .42, { m: 'metal', n: 5, step: 1 }); k.tube([[0, -4.4, 0], [0, -6.6, .6]], .4, { m: 'metal', n: 5, step: 1 })
  fin(k, [[6.4, -3.8], [10.8, -3.8], [10.8, -13.8], [6.4, -13.8]], 2.4, { m: 'metal', b: .3 }); if (st) k.tube([[-1.4, -13.4, -10], [-1.4, -19, 0], [-1.4, -19, 14], [-1.4, -11, 27], [-1.2, -3.4, 33]], .75, { m: st, n: 4, step: 2 })
} }

// A private of the 82nd Airborne Division near Sainte-Mere-Eglise, June 1944, on the way through an orchard: the jump suit of 1942 with canvas sewn on elbows, knees and pockets, tapes around the thighs, tall laced brown boots, a knife on the calf. The helmet under a net, its straps loose at the cheeks with the cup on the chin, the badge on his left sleeve and the flag of the landing on the right one, web suspenders, field bag on the back, a coil of rope, a short shovel. The small carbine with its stock of wire.
models['us-inf-paratrooper-carbine'] = {
  family: 'us-airborne', real: true,
  paint: { main: '#aa9b74', panel: '#b51f2b', trim: '#8c875c', frame: '#6b3c28', metal: '#40464d', rubber: '#535639', glow: '#d9d4c4', accent: '#d9a581', ink: '#15120f', glass: '#1f449f' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.84, 1.62, .34], rot: [.2, .16, 0], right: [-1, -.55, 0], left: [.3, -1, -.1], palm: [-1, -.1, 0] }, bones: { foot: [.8, 1.15, -.95], waist: 5.7, hip: [.55, 4.8], bow: .16, headZ: .5 }, look: -.06,
    gun: m1a1, coat: jumpJacket({ dark: 'rubber', shirt: 'rubber', patchOn: allAmerican, flagOn: sleeveFlag }), legs: jumpTrousers({ dark: 'rubber', knife: trenchKnife }),
    head(k) { fieldFace(k, { who: 'c', stubble: .5 }); helmetM1(k, { net: 'trim', strap: 'para', mesh: 12 }) },
    belt(k, S) {
      pistolBelt(k, S); for (const at of [.09, .17]) carbinePouch(k, S, { at }); firstAid(k, S, { at: -.09, off: 2.4 }); canteen(k, S, { at: -.36 })
      hang(k, S, BELT - .06, around(S, BELT, -.24), () => ropeCoil(k), { off: 1.6 }); hang(k, S, BELT - .2, around(S, BELT, .36), () => shovel1910(k), { off: 3.2 })
    },
    chest(k, S) { suspenders(k, S); hang(k, S, 1.86, .8, () => k.at(0, -4, 4, () => mk2(k)), { off: 1.2 }) },
    back: (k, S) => hang(k, S, 1.6, PI, () => fieldBag(k), { off: 1.6 }),
  }),
}
