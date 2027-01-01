// The men of the German Afrika Korps, Libya 1941 and Tunisia 1943, in the tropical dress: a rifleman, a man of the assault squad with the MP 40, an armoured engineer with the magnetic charge, a tank hunter with the anti-tank rifle.
import { BELT, around, guns, hand, soldier } from './people.js'
import { mp40Shut } from './de-assault-troops.js'
import { beltGrenades, held, kit, pale, rest, riflePouch, tiredFace } from './de-dress.js'
import { acrossBack } from './de-paratroopers.js'
import { wireCutters } from './de-engineers.js'
import { desertGoggles, grenadeSack, longTrousers, magneticCharge, neckGoggles, pzb39, sandHelmet, sandScarf, shirtInFront, tropicalBottle, tropicalBreeches, tropicalCap, tropicalShirt, tropicalShorts, tropicalTunic, webBelt, webFrog, webMagPouch, webSpade, webStraps } from './de-dress-dak.js'

export const models = {}
const PI = Math.PI

/** The Kar98k with the short bayonet fixed under its muzzle: 25 cm of blade, brown grips. */
export const kar98kBayonet = { ...guns.kar98k, draw(k, o) {
  guns.kar98k.draw(k, o); const Y = -2.3
  k.at(0, Y, 69.4, () => k.box(1.9, 2.5, 11.2, { m: 'frame', b: .5 })); pale(k, () => { k.at(0, Y, 63, () => k.box(1.9, 3, 1.7, { m: 'metal', b: .3 })); k.at(0, Y + .1, 75.4, () => k.box(1.5, 4.6, .8, { m: 'metal', b: .1 })); k.at(0, Y - .1, 0, () => k.plate([[-1.2, 75.6], [1.2, 75.6], [1.2, 97.5], [-.1, 101], [-1.2, 99]], .5, { m: 'metal', b: .1 }), [0, 0, PI / 2]) })
} }

// A rifleman of a motorised rifle regiment of the Afrika Korps on the march to Tobruk, Libya, April 1941: still in the new olive tunic.
models['de-inf-dak-panzergrenadier'] = {
  family: 'de-afrika-korps', real: true,
  paint: { main: '#74704a', panel: '#85784f', trim: '#b58f55', frame: '#6f4029', metal: '#37393f', rubber: '#8f8a68', glow: '#ffffff', accent: '#cf9c74', ink: '#15120f', glass: '#4f8a3a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-1.06, .71, -.17], rot: [-.2, .21, .2], right: [-.72, -.56, -.42], left: [.38, -.92, .08] }, gun: held(kar98kBayonet, { bar: [-.45, .79, .41], back: [-.81, -.56, .2], fixed: true }, { bar: [.4, -.21, .89], back: [-.58, -.81, .06], fixed: true }),
    bones: { hip: [.54, 5.02], waist: 5.92, foot: [.7, 1.62, -1.35], bow: .22, chest: .55 }, gunOptions: { strap: 'frame' },
    coat: tropicalTunic({ board: 'main', piping: 'glass', inner: (k, S) => sandScarf(k, S), step: [.12, -.1] }), legs: tropicalBreeches({ fat: .03 }),
    head(k) { tiredFace(k, { who: 'a', beard: .5 }); tropicalCap(k, { angle: 'glass' }) },
    ...kit({ belt: false, straps: false, ammo: null, tin: true, sling: false, spade: null, bottle: false, bayonet: false, leather: 'frame', canvas: 'panel', paintM: 'rubber', web: 'trim', extra: {
      belt(k, S) { webBelt(k, S); riflePouch(k, S, { m: 'frame' }); rest(k, S, BELT - .22, around(S, BELT, -.315), () => tropicalBottle(k, { body: 'rubber' }), { w: 12, h: 24, off: 3.4 }); rest(k, S, BELT, around(S, BELT, .3), () => webSpade(k, { bayonet: q => webFrog(q, { empty: true }) }), { w: 15, h: 19, off: .5 }) },
      chest(k, S) { webStraps(k, S, { lift: .9 }); neckGoggles(k, S) },
    } }),
  }),
}

// A man of an assault squad with the MP 40, before Tobruk, Libya, May 1941: in the tropical shirt, the helmet daubed with wet sand.
models['de-inf-dak-assault-mp40'] = {
  family: 'de-afrika-korps', real: true,
  paint: { main: '#928660', panel: '#6f6a45', trim: '#b58f55', frame: '#68402a', metal: '#37393f', rubber: '#8f8a68', glow: '#ffffff', accent: '#c58f68', ink: '#15120f', glass: '#bfa672' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.74, .73, 1.15], rot: [-.06, .36, .11], right: [-.52, -.54, -.66], left: [.94, -.32, .08] }, gun: held(mp40Shut, { bar: [-.3, .94, .12], back: [-.92, -.32, .21], fixed: true }, { bar: [.24, .97, 0], back: [.3, 0, .95], pole: [.8, -.85, .12], fixed: true }),
    bones: { foot: [.72, 1.3, -1.1], bow: .24, chest: .4 }, look: -.12,
    coat: tropicalShirt({}), legs: tropicalBreeches({ loose: true, y: .62, fat: .05 }),
    head(k) { tiredFace(k, { who: 'b', beard: .8 }); sandHelmet(k, { m: 'glass', goggles: desertGoggles({ t: .58, tail: .55 }) }) },
    ...kit({ belt: false, straps: false, ammo: null, tin: false, spade: null, bottle: false, bayonet: false, leather: 'frame', canvas: 'rubber', web: 'trim', zelt: 'belt', tent: { m: 'glass', b: 'frame', g: 'panel' }, extra: {
      belt(k, S) { webBelt(k, S, { steel: 'panel' }); for (const s of [1, -1]) rest(k, S, BELT, around(S, BELT, s * .165), () => webMagPouch(k, { s }), { w: 15, h: 24, off: .6, turn: s * .3 }); beltGrenades(k, S, { n: 2, at: [.062, -.062], m: 'rubber', leather: 'trim' }); rest(k, S, BELT - .22, around(S, BELT, -.315), () => tropicalBottle(k, { body: 'rubber' }), { w: 12, h: 24, off: 3.4 }); rest(k, S, BELT, around(S, BELT, .33), () => webSpade(k), { w: 15, h: 19, off: .5 }) },
      chest(k, S) { webStraps(k, S, { lift: .5 }); grenadeSack()(k, S) },
    } }),
  }),
}

const ON_BACK = acrossBack(guns.kar98k, { slot: 'frame' })
// An armoured engineer of the Afrika Korps in Tunisia, April 1943, on his way to a tank with the magnetic charge that the troops had for a few months: tunic and cap bleached to sand, the sleeves turned up, shorts. By then the angle had gone from the cap.
models['de-inf-dak-panzerpioneer'] = {
  family: 'de-afrika-korps', real: true,
  paint: { main: '#b5a77d', panel: '#968a5c', trim: '#b58f55', frame: '#67402b', metal: '#37393f', rubber: '#66705a', glow: '#ffffff', accent: '#c48d65', ink: '#15120f', glass: '#8d8a6c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.95, .68, 2.15], rot: [.9, .1, 0], right: [-.45, -.7, -.6], free: true }, gun: magneticCharge, left: { at: [1.5, .42, 1.75], rot: [0, 0, 0], draw: () => {}, grip: { at: [0, 0, 0], bar: [.1, 1, .2], back: [1, .1, .1], pole: [.45, -.6, -.9], thick: 1.4 } },
    bones: { hip: [.54, 4.95], waist: 5.85, foot: [.74, 1.6, -1.4], bow: .32, chest: .2 }, look: .1,
    coat: tropicalTunic({ pattern: 2, board: 'main', piping: 'ink', rolled: true, rank: 1, step: [.12, -.1], inner: (k, S) => shirtInFront(k, S, { m: 'glass' }) }), legs: tropicalShorts({ wool: 'glass', canvas: 'glass' }),
    head(k) { tiredFace(k, { who: 'c', beard: .7 }); tropicalCap(k, {}) },
    ...kit({ belt: false, straps: false, ammo: null, tin: false, spade: null, bottle: false, bayonet: false, leather: 'frame', canvas: 'glass', web: 'trim', extra: {
      belt(k, S) { webBelt(k, S, { steel: 'rubber' }); riflePouch(k, S, { m: 'frame', sides: [-1] }); rest(k, S, BELT - .22, around(S, BELT, -.315), () => tropicalBottle(k, { coconut: true }), { w: 12, h: 24, off: 3 }); rest(k, S, BELT, around(S, BELT, .3), () => webSpade(k, { bayonet: q => webFrog(q) }), { w: 15, h: 19, off: .5 }); rest(k, S, BELT + .3, around(S, BELT, .14), () => { wireCutters(k, { grip: 'metal' }); k.at(0, -5.2, 1, () => k.box(8.6, 4.4, 5.4, { m: 'trim', b: .3 })) }, { w: 9, h: 30, off: 1, turn: .25 }) },
      chest(k, S) { webStraps(k, S, { lift: .9 }); ON_BACK.chest(k, S) }, back: k => ON_BACK.back(k),
    } }),
  }),
}

// A tank hunter of the Afrika Korps in the desert of Libya, summer 1941, after a photograph: tunic and cap bleached nearly white, the pink of the tank hunters on his dark shoulder straps, no belt, dust goggles on the cap, the long anti-tank rifle carried by its handle.
models['de-inf-dak-panzerjaeger'] = {
  family: 'de-afrika-korps', real: true,
  paint: { main: '#cabf9c', panel: '#9c8f63', trim: '#8f8a68', frame: '#6b442c', metal: '#333539', rubber: '#4b4a35', glow: '#ffffff', accent: '#bf8760', ink: '#15120f', glass: '#dc8b98' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.64, -1.8, .3], rot: [.12, -.14, 0], right: [-.5, .05, -.9], free: true }, gun: pzb39, left: { at: [1.55, -1.5, -.2], rot: [1.18, -.55, 0], draw: () => {} },
    bones: { foot: [.6, 1.25, -1.15], bow: .08, chest: .06 }, look: .22,
    coat: tropicalTunic({ board: 'rubber', piping: 'glass', rank: 1, badge: 'metal', belted: false, step: [.1, -.08], bends: [.3, .3], flare: .03, inner: (k, S) => shirtInFront(k, S, { m: 'rubber' }) }), legs: longTrousers({ canvas: 'trim' }), hand: (k, q) => hand(k, q.bar === 2.8 ? q : { ...q, way: 'open' }),
    head(k) { tiredFace(k, { who: 'd', beard: .5 }); tropicalCap(k, { angle: 'glass', white: 'main', dress: desertGoggles({ t: .7, tail: .62 }) }) },
  }),
}
