// German assault troops: the camouflaged storm trooper and the sergeant with the Knight's Cross.
import { soldier, trousers, wraps, helmets, guns, hang, lay, around, BELT } from './people.js'
import { cap43, held, kit, pistolHolster, tiredFace, tunic } from './de-dress.js'
import { SPLINTER, armySmock, assaultBadge, buttonRibbon, collarBraid, dyedShell, faceFringe, grenadeBundle, ironCross, leafy, neckCross } from './de-dress-special.js'

export const models = {}

// A man of an assault platoon, Russia, autumn 1943: the long army smock in splinter cloth, tied at the breast, its hood lying on his back, a helmet in a cover of the same cloth with leaves in its loops, and a fringe of cloth strips before his face. He creeps forward with the first pattern of the StG 44.
// Leather and canvas over the smock: a belt, two slanting pouches for the bent magazines, a bundle of grenade heads on the right hip, the assault pack with its rolled tent cloth.
models['de-inf-stormtrooper-camouflage'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#a59e7a', panel: '#46603f', trim: '#7c8a42', frame: '#694331', metal: '#38393b', rubber: '#676e5c', glow: '#ffffff', accent: '#cf9c78', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.0, .6, 1.6], rot: [-.14, .93, -.17], right: [-.57, -1.6, -.82], left: [.3, -1, .48] }, bones: { waist: 5.46, hip: [.56, 4.56], foot: [.86, 1.4, -1.1], bow: .2, chest: .345 }, look: -.06,
    gun: held(guns.stg44, { bar: [.35, .93, .36], back: [-.61, .475, -.63] }, { at: [0, 0, 28], thick: 3, bar: [.17, -.27, .985], back: [-.11, -.96, -.25] }), coat: armySmock({ pat: SPLINTER, rain: 'panel', belt: true, hood: 'down', collar: 'rubber', bars: 'rubber', long: 1.35, lace: 'rubber' }), legs: trousers({ m: 'rubber', to: 1.5, fat: .03, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'rubber', strap: 'metal' }) }),
    head(k) {
      tiredFace(k, { who: 'c', beard: .9 }); helmets.stahlhelm(k, { m: 'main', id: 72, raw: false, dress(q, H) {
        dyedShell(q, H, { pat: SPLINTER, ink: { b: 'frame', g: 'panel' }, rain: 'panel' }, { id: 72 }); faceFringe(q, H)
        leafy(q, H, [[.55, .5, .9], [1.6, .58, 1], [2.7, .52, 1], [3.6, .55, 1], [4.7, .58, 1], [5.7, .48, .9]], { loop: 'main' })
      } })
    },
    ...kit({ ammo: 'stg44', bag: false, bottle: false, tin: false, zelt: 'back', canvas: 'rubber', tent: { m: 'main', b: 'frame', g: 'panel' }, extra: { belt: (k, S) => hang(k, S, BELT, around(S, BELT, -.335), () => k.at(0, 2, 9.8, () => grenadeBundle(k), [0, 0, .1]), { off: .6 }) } }),
  }),
}

// A sergeant of the infantry who holds the Knight's Cross, Russia, winter 1943 to 1944: no parade dress, the wool blouse of every grenadier with pointed pocket flaps, silver braid around its dark green collar, the field cap with the long peak. The black cross hangs out of the closed collar over the top button, its middle blank.
// Below it the ribbon in the second buttonhole, the Iron Cross and the oval assault badge on the left pocket. Belt, magazine pouches on the right, the pistol on the left, marching boots; the StG 44 held low.
models['de-inf-knights-cross-stg44'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#717966', panel: '#3c4d42', trim: '#c9cbc3', frame: '#70402f', metal: '#38393b', rubber: '#77745c', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.43, .35, 1.5], rot: [.15, .51, .2], right: [-.69, -.6, -.72], left: [.84, -1, .27] }, bones: { foot: [.7, .46, -.4], bow: 0, chest: .24 }, look: -.14,
    gun: held(guns.stg44, { bar: [-.35, .93, .36], back: [-.83, -.44, .335] }, { at: [0, -.9, 23], thick: 3, bar: [.37, .4, .93], back: [.22, -.925, .31] }), coat: tunic({ year: 42, collar: 'panel', board: 'panel', piping: 'trim', tabs: null, eagle: 'trim', eagleOn: 'panel', boards: { braid: 'trim', pips: 1 } }), legs: trousers({ m: 'main', to: .84, fat: .03, puff: .1, wear: wraps.jackboots({ y: .8 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'd', beard: .3, tired: .8 }); k.at(0, -.06, .05, () => cap43(k, { m: 'main', bird: 'trim' }), [-.1, 0, -.05], 1.07) },
    ...kit({ ammo: 'stg44', ammoSides: [-1], straps: false, tin: false, spade: null, bayonet: false, canvas: 'rubber', felt: 'frame', extra: {
      belt: (k, S) => hang(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k), { off: .6 }),
      chest(k, S) { collarBraid(k, S, { core: null }); neckCross(k, S); buttonRibbon(k, S); lay(k, S, 1.16, .74, () => ironCross(k, { r: 2.2 }), { d: .06 }); assaultBadge(k, S, .93, .5, { d: .06 }) },
    } }),
  }),
}
