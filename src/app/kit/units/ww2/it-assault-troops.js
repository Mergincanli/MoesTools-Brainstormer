// The Italian assault troops of the desert war: an assault engineer of the army and a paratrooper of the Folgore division.
import { BELT, STAND, around, cm, hang, soldier } from './people.js'
import { held, rest } from './de-dress.js'
import { acrossBack } from './de-paratroopers.js'
import { FLAMES, belt91, boxCharge, breeches, camoSmock, canteen33, crossStrap, italianFace, jumpTrousers, m33, m42Para, mab38, mabPouch, maskBag35, moschetto38, paraDagger, poleSheath, pouchNeck, pouchSet, sahariana, sapperBadge, shirtIn } from './it-dress.js'

export const models = {}
const PI = Math.PI

const POLES = acrossBack({ draw: k => k.at(0, 0, 0, () => poleSheath(k, { m: 'panel', tie: 'trim' }), [PI / 2, 0, 0]) }, { at: [.12, .78, -1.0], way: [-.42, .9, 0], ends: [40, -34], slot: 'trim', w: 3.4 })

// An assault engineer of the XXXI battalion of guastatori at the breach of the Tobruk fortress, Libya, 20 June 1942: in the left hand a box charge of three kilos for the loophole of a bunker, its pole in a sheath on the back.
models['it-inf-guastatore'] = {
  family: 'it-assault-troops', real: true,
  paint: { main: '#b7a274', panel: '#8f8460', trim: '#717a5c', frame: '#6b4023', metal: '#3a3c40', rubber: '#696a4c', glow: '#ffffff', accent: '#c48c63', ink: '#15120f', glass: '#9c2f2c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.07, .39, .84], rot: [-.02, .16, .1], right: [-.39, -.23, -.89], free: true }, gun: held(mab38, { bar: [-.3, .88, .37], back: [-.93, -.36, .1], fixed: true }), gunOptions: { strap: null },
    left: { at: [1.56, -1.2, .24], rot: [-.06, .08, 0], draw: k => cm(k, () => boxCharge.draw(k)), grip: { ...boxCharge.grip, bar: [0, .24, 1], fixed: true, pole: [.4, -.2, -1] } },
    bones: { foot: [.72, 1.5, -1.25], bow: .2, chest: .3, hip: [.54, 5.1], waist: 6.0 }, look: -.05,
    coat: sahariana({ flames: FLAMES.engineers, badge: sapperBadge(), inner: shirtIn({ m: 'rubber', low: 1.2 }), step: [.14, -.12] }), legs: breeches({ shoe: 'frame', shoeTone: .25 }),
    head(k) { italianFace(k, { who: 'b', beard: .75 }); m33(k, { leather: 'trim' }) },
    belt(k, S) { belt91(k, S); for (const s of [.135, -.113]) rest(k, S, BELT, around(S, BELT, s), () => mabPouch(k), { w: 15, h: 19, off: .5 }); rest(k, S, BELT - .1, around(S, BELT, -.455), () => maskBag35(k), { w: 15, h: 30, off: .6 }); rest(k, S, BELT - .28, around(S, BELT, -.305), () => canteen33(k, { web: 'trim' }), { w: 13, h: 18, off: .5 }) },
    chest(k, S) { crossStrap(k, S, { hip: -1, to: [-.455, 7], chest: .3 }); crossStrap(k, S, { hip: -1, up: .2, m: 'trim', w: 2, d: 2.3, to: [-.305, 3.8], chest: .3 }); crossStrap(k, S, { hip: 1, m: 'trim', w: 3.4, d: 2.7, to: [.31, 0], chest: .3 }) }, back: k => POLES.back(k),
  }),
}

// A paratrooper of the 187th regiment of the Folgore division in the line south of El Alamein, Egypt, October 1942: camouflage smock and helmet cover, quilted knee pads, loose trousers in high laced boots, the cavalry carbine at the shoulder.
models['it-inf-folgore-paratrooper'] = {
  family: 'it-assault-troops', real: true,
  paint: { main: '#7d825a', panel: '#a2925f', trim: '#9a8648', frame: '#8a5039', metal: '#3a3b3c', rubber: '#5f654a', glow: '#ffffff', accent: '#bd8459', ink: '#15120f', glass: '#2c62b8' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.03, .45, .92], rot: [-.18, .27, .1], right: [-.54, -.38, -.76], left: [.72, -.69, .04] }, bones: { ...STAND, foot: [.66, .7, -.62], bow: .1, chest: .45 }, look: -.1,
    gun: held(moschetto38, { bar: [-.25, .88, .42], back: [-.94, -.32, .12], fixed: true }, { bar: [.22, -.09, .97], back: [-.39, -.92, 0], fixed: true }), gunOptions: { strap: 'rubber', open: true },
    coat: camoSmock({}), legs: jumpTrousers({ fat: .06, shoe: 'frame', shoeTone: .4 }),
    head(k) { italianFace(k, { who: 'c', beard: 1, hair: 'ink' }); m42Para(k, { pad: 'frame', strap: 'frame', tone: 1.1 }) },
    belt(k, S) { belt91(k, S, { m: 'rubber' }); pouchSet(k, S, { m: 'rubber', at: .17 }); hang(k, S, BELT, around(S, BELT, .062), () => paraDagger(k, { grip: 'frame' }), { off: 2.6 }); rest(k, S, BELT - .28, around(S, BELT, .325), () => canteen33(k, { m: 'rubber' }), { w: 13, h: 18, off: .5 }) },
    chest(k, S) { pouchNeck(k, S, { m: 'rubber', at: .17, d: .6 }); crossStrap(k, S, { hip: 1, d: 1.8, neck: .55, over: .72, to: [.325, 3.8], chest: .45 }) },
  }),
}
