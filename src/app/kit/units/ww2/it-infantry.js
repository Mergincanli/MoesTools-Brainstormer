// The Italian infantry of the war in Africa and on the coasts of Sicily: a rifleman of the Bersaglieri, an old soldier of a coastal division, an officer of the coast artillery.
import { BELT, STAND, around, cm, hand, soldier } from './people.js'
import { carrySling, held, rest } from './de-dress.js'
import { slungRifle } from './de-dress-special.js'
import { toned } from './us-dress.js'
import { unit } from '../../forms.js'
import { overShoulder, shirtTie, toChest } from './uk-dress.js'
import { glasses } from './uk-officers.js'
import { FLAMES, adrian16, bayonet91, belt91, breadBag, breeches, canteen33, crossStrap, cuffBars, flatHand, fucile91, holster34, italianFace, lies, m33, mab38, maskBag35, moschetto91, officerBelt, officerBreeches, officerCap40, pouchNeck, pouchSet, sahariana, shirtIn, tunic40 } from './it-dress.js'

export const models = {}

// A rifleman of the 7th regiment of Bersaglieri in the Marmarica, Libya, November 1941: he comes forward at the quick step of his corps, the carbine before his chest; cock feathers on the steel helmet, desert jacket with crimson flames.
const RUN = { hip: [.55, 4.8], waist: 5.7, foot: [.7, 1.8, -1.7], bow: .24, chest: .3 }
models['it-inf-bersagliere'] = {
  family: 'it-infantry', real: true,
  paint: { main: '#b9a67b', panel: '#a39468', trim: '#6c7559', frame: '#744626', metal: '#3b3f40', rubber: '#5c644d', glow: '#ffffff', accent: '#c08a62', ink: '#15120f', glass: '#7d1728' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.69, .4, 1.34], rot: [-.5, .74, .09], right: [-.46, -.44, -.77], left: [.67, -.71, -.19] }, bones: RUN, look: .02,
    gun: held(moschetto91, { bar: [.03, .9, .43], back: [-.99, .08, -.1], fixed: true }, { bar: [.1, -.06, .99], back: [-.43, -.9, -.01], fixed: true }), gunOptions: { strap: 'trim' },
    coat: sahariana({ flames: FLAMES.bersaglieri, inner: shirtIn({ m: 'rubber', low: 1.2 }), step: [.2, -.18] }), legs: breeches({ shoe: 'frame', shoeTone: .3 }),
    head(k) { italianFace(k, { who: 'a', beard: .55 }); m33(k, { plume: { back: .7 }, stencil: 'bersaglieri', number: 7 }) },
    belt(k, S) { belt91(k, S); pouchSet(k, S); rest(k, S, BELT - .1, around(S, BELT, .33), () => breadBag(k), { w: 24, h: 21, off: .3, wrap: true }); rest(k, S, BELT - .28, around(S, BELT, -.3), () => canteen33(k, { web: 'trim' }), { w: 13, h: 18, off: .5 }) },
    chest(k, S) { pouchNeck(k, S, { d: 1.7 }); crossStrap(k, S, { hip: 1, w: 3, d: 2.3, to: [.33, 11], chest: .3 }); crossStrap(k, S, { hip: -1, m: 'trim', w: 2, d: 2.6, to: [-.3, 3.8], chest: .3 }) },
  }),
}

// An old soldier of the 206th coastal division on the shore near Gela, Sicily, July 1943: he shades his eyes and looks out to sea, the long rifle of 1891 on his right shoulder. The helmet is the one of the last war, the woollen tunic faded and open at the neck over the shirt.
const PI = Math.PI, LOOKOUT = { ...STAND, foot: [.64, .45, -.35], bow: 0, chest: .06 }
const SLUNG = slungRifle(fucile91, {
  at: [-1.5, .1, -1.2], rot: [-PI / 2 + .05, 0, .1], hand: [-.8, 1.3, .86], back: [-.6, .1, .8], pole: [-.7, -1, -.5], slot: 'trim', w: 2.6,
  path: [[-1.5, 2.72, -.83], [-1.16, 2.36, -.42], [-.88, 2.26, .12], [-.8, 1.9, .62], [-.8, 1.3, .84], [-.95, .7, .86], [-1.24, .1, .66], [-1.43, -.6, .22], [-1.44, -1.32, -.42]],
})
models['it-inf-coastal-reservist'] = {
  family: 'it-infantry', real: true,
  paint: { main: '#82856b', panel: '#73775c', trim: '#60664a', frame: '#6e4428', metal: '#3b3d40', rubber: '#686b55', glow: '#ffffff', accent: '#bd8760', ink: '#15120f', glass: '#cfc9b4' },
  build: (rig, u) => soldier(rig, u, {
    ...SLUNG, bones: LOOKOUT, look: -.05, hand: (k, q) => (q.trigger || q.bar < 1.3 ? hand(k, q) : flatHand(k, q)),
    left: { at: [.5, 3.29, 1.14], rot: [0, 0, 0], draw: () => {}, grip: { at: [0, 0, 0], bar: [-.25, -.1, -1], thick: 2, back: [.12, 1, -.15], pole: [1, -.35, .1] }, swing: 0 },
    coat: tunic40({ low: .98, lapel: .4, flames: { bar: ['glass', 'glass'] }, inner: shirtIn({ m: 'panel', low: .98, throat: 1.5, collar: true }), step: [.05, -.05] }), legs: breeches({ shoe: 'frame', shoeTone: .25 }),
    head(k) { toned(k, { frame: ['steel', .45] }, () => italianFace(k, { who: 'd', beard: .95, moustache: 'clipped', tired: 1.3 })); adrian16(k) },
    belt(k, S) { belt91(k, S); pouchSet(k, S); lies(k, S, BELT, around(S, BELT, .222), () => bayonet91(k), { w: 6, h: 40, off: .4, most: .08, turn: -.05 }); lies(k, S, BELT - .1, around(S, BELT, -.455), () => maskBag35(k), { w: 14, h: 30, off: .3, most: .12 }); rest(k, S, BELT - .28, around(S, BELT, .345), () => canteen33(k, { web: 'trim' }), { w: 13, h: 18, off: .5 }) },
    chest(k, S) { pouchNeck(k, S, { d: 1.2 }); crossStrap(k, S, { hip: -1, w: 3, d: 2.2, to: [-.455, 7], chest: .06 }); crossStrap(k, S, { hip: 1, m: 'trim', w: 2, d: 2.7, to: [.345, 3.8], chest: .06 }) },
  }),
}

// The captain of a battery of the coast artillery near Licata, Sicily, 10 July 1943: he has just let the field glasses sink and looks for his gunners, the Beretta of the battery's guard on its sling under the right arm. Three rows of gold lace on the cap and three bars on the cuffs, black flames edged with yellow.
const CAPTAIN = { ...STAND, hip: [.54, 5.3], waist: 6.2, foot: [.68, .8, -.7], bow: .03, chest: .15 }, UNDER_ARM = { place: [-1.07, .19, .58], rot: [.23, .04, .11], right: [-.42, -.11, -.9], free: true }, GLASSES = { at: [.5, 1.62, 1.5], rot: [-.1, .2, .05] }
const BERETTA = held(mab38, { bar: [-.35, .86, .37], back: [-.88, -.44, .18], fixed: true })
/** The strap of the field glasses in his hand: from both sides of them in a slack bow up the chest, over the fallen collar and around the neck. */
const glassesStrap = (k, S, { at, rot, bones, m = 'metal', low = .8 }) => { for (const s of [1, -1]) {
  const A = toChest({ place: at, rot }, bones, [s * 6.2, -.3, -2.6]), u = S.to(1.66), E = S(u, s * .4).map((x, i) => x + S.normal(u, s * .4)[i] * .1), mid = f => A.map((x, i) => x + (E[i] - x) * f - (i === 1 ? low * 4 * f * (1 - f) : 0) + (i === 2 ? .16 * Math.sin(f * PI) : 0)), p = (x, y, z, n) => ({ at: [s * x, y, z], n: unit([s * n[0], n[1], n[2]]) })
  overShoulder(k, S, [{ at: A, n: [s, 0, .3] }, { at: mid(.2), n: [s, 0, .5] }, { at: mid(.5), n: [s * .6, 0, 1] }, { at: mid(.8), n: [s * .2, .2, 1] }, { at: E, n: [s * .3, .1, 1] }, p(.5, 1.93, .68, [.4, .4, .8]), p(.57, 2.17, .5, [.6, .7, .6]), p(.51, 2.37, .33, [.4, 1, .4]), p(.5, 2.52, .05, [.2, 1, 0]), p(.4, 2.56, -.27, [.2, 1, -.2]), p(0, 2.57, -.48, [0, 1, -.3])], 1.1, { m, h: .32, d: 0, seg: 4, under: true })
} }
models['it-inf-coastal-artillery-officer'] = {
  family: 'it-infantry', real: true,
  paint: { main: '#747a66', panel: '#a9a794', trim: '#586a5a', frame: '#5f3a25', metal: '#33353a', rubber: '#696e58', glow: '#ffffff', accent: '#c6926b', ink: '#15120f', glass: '#c79a36' },
  build: (rig, u) => soldier(rig, u, {
    pose: UNDER_ARM, bones: CAPTAIN, look: .3, gun: BERETTA, gunOptions: { strap: null },
    left: { ...GLASSES, draw: k => cm(k, () => glasses(k)), grip: { at: [.2, 0, 0], bar: [0, 0, -1], thick: 2.6, back: [1, .5, .1], pole: [.6, -1, -.1] }, swing: 0 },
    coat: tunic40({ flames: FLAMES.artillery, inner: (k, S) => shirtTie(k, S, { shirt: 'panel', tie: 'trim', to: 1.16 }), cuff: cuffBars(3), step: [.08, -.07] }), legs: officerBreeches(),
    head(k) { toned(k, { frame: ['frame', .55] }, () => italianFace(k, { who: 'b', beard: .15, moustache: 'clipped', tired: .6 })); officerCap40(k, { number: 12 }) },
    belt(k, S) { officerBelt(k, S); lies(k, S, BELT - .1, around(S, BELT, .2), () => holster34(k), { w: 10, h: 19, off: .3, most: .1 }) },
    chest(k, S) { crossStrap(k, S, { hip: 1, m: 'frame', w: 2.6, d: 1.6, h: .4, to: [.24, 3], chest: .15, over: .84 }); glassesStrap(k, S, { ...GLASSES, bones: CAPTAIN }); carrySling(k, S, { pose: UNDER_ARM, gun: BERETTA, bones: CAPTAIN, over: [[1.35, -.95], [1.78, -1.1], [2.0, -1.45], [1.86, -2.15], [1.3, -2.2], [.75, -2.0]], a: [3, -2.2, 31.8], b: [2.3, -7.6, -29.2], m: 'frame', w: 2.6, d: 2.2 }) },
  }),
}
