// German second-line men on foot: airmen who fight as infantry.
import { BELT, STAND, around, helmets, guns, soldier, strap, trousers, wraps } from './people.js'
import { kit, rest, shortSpade, tiredFace, yStraps } from './de-dress.js'
import { beltGrenades, flightBlouse2, slungRifle, wornWhite } from './de-dress-special.js'

export const models = {}
const PI = Math.PI

// The Kar98k on his right shoulder: behind the arm, the muzzle up beside the helmet, the sling over the shoulder and down the breast, where he holds it.
const SLUNG = slungRifle(guns.kar98k, {
  at: [-1.62, .1, -1.1], rot: [-PI / 2 + .11, 1.05, -PI / 2 - 1.05], hand: [-.78, 1.3, .86], back: [-.6, .1, .8], pole: [-.7, -1, -.5],
  path: [[-1.44, 1.8, -1.04], [-1.08, 2.29, -.4], [-.86, 2.26, .12], [-.78, 1.9, .62], [-.78, 1.3, .84], [-.9, .7, .72], [-1.13, .1, .29], [-1.42, -.6, -.48], [-1.62, -1.24, -1.08]],
})

// The airman of a field battalion in Russia, spring 1942, all in blue-grey: a short flight blouse without breast pockets over a knitted pullover, tabs with the three gulls of a senior private, a helmet with the last flakes of its white winter paint, high black boots.
// Leather belt, braces and pouches, two stick grenades pushed slantwise under the belt, the light strap of the gas mask tin across his chest. The rifle hangs on his right shoulder, his hand on the sling.
models['de-inf-luftwaffe-field'] = {
  family: 'de-sailors-airmen-eastern', real: true,
  paint: { main: '#667384', panel: '#c29a3c', trim: '#c4c3b8', frame: '#6d452b', metal: '#33353a', rubber: '#4d5661', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    ...SLUNG, bones: { ...STAND, foot: [.62, .42, -.3], chest: .12 }, look: .22, left: { at: [1.42, -.42, .5], rot: [.7, -.5, .1] },
    coat: flightBlouse2({ medal: ['metal', 'trim', 'frame'] }), legs: trousers({ m: 'main', fat: .04, to: .7, puff: .1, wear: wraps.jackboots({ y: .7 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'b', beard: .6, look: .2 }); k.at(0, .03, -.02, () => helmets.stahlhelm(k, { m: 'rubber', id: 72, leather: 'frame', raw: false, dress: (q, H) => wornWhite(q, H) }), [-.07, 0, 0]) },
    ...kit({ leather: 'frame', canvas: 'rubber', felt: 'frame', straps: false, sling: false, spade: null, bayonet: false, extra: {
      belt: (k, S) => rest(k, S, BELT, around(S, BELT, .3), () => shortSpade(k, { m: 'metal', wood: 'frame' }), { w: 15, h: 19, off: .5 }),
      chest(k, S) { yStraps(k, S, { m: 'frame', d: .95 }); strap(k, S, [[2.2, .3], [1.7, .62], [1.1, 1.05], [.5, 1.35], [.1, 1.5]], 1.8, { m: 'rubber', h: .35, d: 1.3 }); beltGrenades(k, S, { m: 'rubber' }) },
    } }),
  }),
}
