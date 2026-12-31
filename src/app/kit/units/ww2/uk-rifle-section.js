// British rifle sections: the ordinary infantry in battledress.
import { fin } from '../../forms.js'
import { soldier, face, hang, around, BELT } from './people.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

// A fusilier in Normandy, August 1944: the flat dish under a net with rags of sacking, a moustache, the collar open; the short blouse with hidden buttons over the belt of web, two large pouches, the wide pocket for the map on the left thigh, short anklets over black boots. High on his back the small pack with the gas cape under its flap, the large shovel behind it with the blade up to the helmet and the handle down to the thigh, the digging tool across the small of his back. The No. 4 across his body, the butt under his right arm, the muzzle up to the left.
models['uk-inf-rifleman-no4'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6f5e3f', panel: '#4d5236', trim: '#a39c6b', frame: '#7d5230', metal: '#393b3c', rubber: '#a12c22', glow: '#ffffff', accent: '#d9a57f', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.95, .35, .9], rot: [-.28, .55, 0], right: [-.75, -1, -.5], left: [.6, -1, -.15] }, bones: { hip: [.54, 5.26], waist: 6.16, foot: [.62, .95, -.8], bow: .07, chest: .42 }, look: .3,
    gun: D.no4, coat: D.blouse({ badges(k, S, s) { D.title(k, S, s, { text: 'ROYAL WELCH FUSILIERS', w: 11.6 }); D.welshSign(k, S, s) } }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: ['moustache', .55], tired: .8 }); D.mk2(k, { net: 'main', rag: true }) }, [.02, 0, .03]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .34, around(S, BELT, .5), () => D.tool37(k), { off: 1.4 }); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 })
      hang(k, S, BELT + .04, around(S, BELT, .3), () => D.maskBag43(k), { off: 1.4 }); hang(k, S, BELT, around(S, BELT, .2), () => D.frog37(k), { off: 1.2 })
    },
    chest(k, S) { D.straps37(k, S); D.sling37(k, S); k.mirror(() => hang(k, S, .74, .56, () => D.pouch37(k), { off: .3 })) },
    back: (k, S) => hang(k, S, 2.1, PI, () => D.pack37(k, { cape: 'panel', shovel: true }), { off: 1 }),
    more: D.stance({ left: [.66, 1.0, .12], right: [.66, -.75, .5], tilt: -.03, lean: .03 }),
  }),
}

/** The Boys anti-tank rifle, 1.58 m long: a thin barrel with a round slotted muzzle brake and a hooked foresight, the box of the magazine upright on the receiver, all of it on a long flat cradle; a curved leather pad on the butt with a second handle under it, a grip that leans forward, one leg with a T foot. steel: the slot of the light castings, butt and trigger housing; all the rest is black. pad: its leather and wood. */
export const boys = { len: 158, butt: [0, -4, -37], grip: { at: [0, -13.4, -3], bar: [0, .91, -.41], thick: 1.8 }, grip2: { at: [0, -7.4, 30.5], thick: 3 }, muzzle: 116, draw(k, { steel = 'panel', pad = 'frame', leg = .16 } = {}) {
  const m = 'metal', tube = (P, n = 10, slot = m) => k.lathe(P, { axis: 'z', n, m: slot }), side = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b }), box = (y, z, w, h, l, slot = m, r = [0, 0, 0], x = 0) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: 0 }), r)
  // the cradle with its front block, the receiver, the magazine
  side([[-30.5, -2.8], [34, -3.2], [35, -3.6], [35, -7.2], [-30.5, -6.8]], 4.6); side([[29.6, 2.4], [34.4, 2.4], [34.6, -4], [29.6, -4]], 5.2, m, .4); side([[-20, -.6], [-2, -.2], [-1, 1.8], [3.6, 4.4], [18.4, 4.1], [19.4, 2], [19.4, -3.2], [-20, -3.2]], 4, m, .4); side([[4.6, 4], [5.8, 14.8], [18.8, 11], [18, 4]], 2.9, m, .3); side([[5.5, 14.6], [5.7, 15.7], [19.3, 11.8], [19, 10.7]], 3.6, m, 0); box(8.6, 14.8, 3.2, 7.2, .5, 'ink', [-.04, 0, 0])
  // the barrel, the sights, the brake
  tube([[0, 18], [2.5, 18], [2.6, 18.6], [2.6, 24.6], [2.2, 25], [2.2, 29], [2.1, 34.6], [2.1, 39.4], [1.6, 40], [1.2, 106], [1.8, 106.3], [1.8, 109.6], [1.4, 110], [2.9, 113], [3.2, 113.2], [3.2, 114.2], [1.6, 114.3], [1.6, 115.2], [3.2, 115.3], [3.2, 116.4], [1.3, 116.5], [1.3, 114.6], [0, 114.6]], 12)
  k.one(() => { for (const a of [.6, 2.2, 3.7, 5.3]) k.at(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 113.4, () => tube([[.75, 0], [.75, 3.8], [0, 3.9]], 5, m)) }); side([[106.4, 1.2], [108.4, 1.2], [107.8, 4.8], [109.6, 6.6], [108.6, 7.2], [106.2, 6.2]], 1.4, m, 0); box(4, 21.4, 1.8, 3.2, 1.4)
  // the bolt: a ring behind, its handle down on the right
  k.tube([[0, .4, -6.6], [0, 1.8, -7.8], [0, .8, -9], [0, -.6, -8]], .4, { m: m, n: 4, step: 2 }); k.tube([[-2, -.6, -2], [-3.6, -1.4, -2], [-3.8, -7, -1.8]], .6, { m: m, n: 5, step: 2 }); k.at(-3.8, -8, -1.8, () => k.lathe([[0, -1.2], [1.1, -.5], [1.1, .5], [0, 1.2]], { n: 7, m: m, soft: true }))
  // the butt: a bright casting, the curved pad behind it, the cheek rest, the handle below with its guard
  side([[-40, 4], [-29.4, 3.2], [-29.4, -6.6], [-32.4, -10.2], [-36.4, -11.4], [-34.6, -6], [-35.4, -1], [-38, 2.4]], 4.8, steel, .4); side([[-41.4, 4], [-39.4, 4.2], [-36.4, 1.2], [-34.4, -3.4], [-34.2, -7.4], [-35.8, -11.8], [-38, -11.2], [-37, -6.6], [-37.6, -2.6], [-39.4, 1.2]], 6.2, pad, .7); k.at(0, 3.4, -31.4, () => k.lathe([[1.3, 0], [1.3, 1.6], [0, 1.7]], { n: 8, m: steel })); side([[-28.6, -2.4], [-28.4, 1], [-26, 1.8], [-18.6, 1.4], [-16.4, -.4], [-16.4, -2.4]], 4.4, pad, .6)
  k.at(0, -9, -33.4, () => k.lathe([[1.3, -.6], [1.4, 2], [2.1, 4], [1.6, 7], [1.7, 9.6], [2.4, 10.8], [2.2, 12.2], [0, 12.6]], { axis: 'z', n: 8, m: pad }), [.85, 0, 0]); k.tube([[0, -9.6, -34.6], [0, -15, -35.4], [0, -19.4, -32], [0, -19.6, -26]], .55, { m: steel, n: 4, step: 3 })
  // the grip and its trigger
  side([[-7.6, -6.6], [-.6, -6.6], [-.8, -9.6], [-5.4, -10.4]], 3, steel, .3); side([[-6.4, -9.4], [-1.6, -9], [-.2, -13], [2.6, -18.4], [-1.4, -20], [-4.8, -14.4]], 3.2, pad, .6); k.tube([[0, -7, 5.2], [0, -10.2, 4.8], [0, -10.8, 1.8], [0, -9.4, -1.6]], .4, { m: steel, n: 4, step: 2 }); k.tube([[0, -7, 1.6], [0, -9.6, 2.4]], .35, { m, n: 4 })
  // the leg
  k.at(0, -7, 21.4, () => { box(-1.4, 0, 3, 3.6, 3.4, m); k.lathe([[1.1, -22], [1.2, -13], [1.7, -12.6], [1.7, -5], [1.3, -4.6], [1.3, -2]], { n: 8, m }); k.at(0, -23, 0, () => { k.box(19, 1.6, 4, { m: pad, b: .3 }); box(-1.8, 1.4, 19, 3, .7, m); box(1.3, 0, 3.4, 1.6, 3.4, m) }) }, [-leg, 0, 0])
} }

// The man with the Boys rifle, France in the winter of 1939 to 1940: he has the 16 kg level across his belly, the padded butt beside his right elbow, the long thin barrel with its round brake out to his left, the box of the magazine on top, one leg with a T foot below. The dish of his helmet is bare, the collar hooked shut, the square bag of the gas mask high on his breast; the gas cape is a roll on top of the small pack, the long bayonet at his left hip.
models['uk-inf-boys-rifleman'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6e6044', panel: '#5b573e', trim: '#a49b76', frame: '#5e3a25', metal: '#34383c', rubber: '#8d8f88', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.62, .02, 1.42], rot: [-.1, .72, .05], right: [-.5, -1, -.7], left: [.7, -1, -.3] }, bones: { hip: [.54, 5.24], waist: 6.14, foot: [.66, 1.0, -.85], bow: -.03, chest: .3 }, look: .25,
    gun: boys, gunOptions: { steel: 'rubber', leg: .5 }, coat: D.blouse({ neck: 'closed' }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'a', beard: .35, tired: .6 }); D.mk2(k) }, [.03, 0, -.04]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }); hang(k, S, BELT, around(S, BELT, .24), () => D.frog37(k, { sword: true }), { off: 1.2 })
    },
    chest(k, S) { D.straps37(k, S, { x: .72 }); k.mirror(() => hang(k, S, .74, .74, () => D.pouch37(k), { off: .3 })); D.maskCord40(k, S); hang(k, S, 1.72, 0, () => D.maskBag40(k), { off: 2.6 }) },
    back: (k, S) => hang(k, S, 2.0, PI, () => { D.pack37(k); k.at(0, 5.4, 6, () => D.capeRoll(k)) }, { off: 1 }),
    more: D.stance({ left: [.72, .95, .15], right: [.7, -.7, .5], tilt: -.03, lean: .04 }),
  }),
}
