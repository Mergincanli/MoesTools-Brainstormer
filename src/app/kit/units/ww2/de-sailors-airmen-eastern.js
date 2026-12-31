// German second-line men on foot: airmen who fight as infantry.
import { soldier, trousers, wraps, helmets, guns, strap } from './people.js'
import { kit, tiredFace } from './de-dress.js'
import { beltGrenades, flightBlouse2, wornWhite } from './de-dress-special.js'

export const models = {}

// The airman of a field battalion in Russia, spring 1942, all in blue-grey: a short flight blouse without breast pockets over a knitted pullover, tabs with the three gulls of a senior private, a helmet with the last flakes of its white winter paint, high black boots.
// Leather belt, braces and pouches, two stick grenades pushed slantwise under the belt, the light strap of the gas mask tin across his chest. The Kar98k in his shoulder.
models['de-inf-luftwaffe-field'] = {
  family: 'de-sailors-airmen-eastern', real: true,
  paint: { main: '#667384', panel: '#c29a3c', trim: '#c4c3b8', frame: '#6d452b', metal: '#33353a', rubber: '#4d5661', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.84, 1.42, .56], rot: [.2, .2, 0], right: [-.7, -.9, -.6], left: [.6, -1, -.1] }, bones: { foot: [.78, .6, -.5], bow: .02 }, look: -.16,
    gun: guns.kar98k, gunOptions: { strap: 'frame' }, coat: flightBlouse2({ medal: ['metal', 'trim', 'frame'] }), legs: trousers({ m: 'main', fat: .04, to: .7, puff: .1, wear: wraps.jackboots({ y: .7 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'b', beard: .6, look: -.2 }); k.at(0, .03, -.02, () => helmets.stahlhelm(k, { m: 'rubber', id: 72, leather: 'frame', raw: false, dress: (q, H) => wornWhite(q, H) }), [-.07, 0, 0]) },
    ...kit({ leather: 'frame', canvas: 'rubber', felt: 'frame', sling: false, extra: {
      chest(k, S) { strap(k, S, [[2.2, .5], [1.6, .86], [.9, 1.25], [.2, 1.6]], 2, { m: 'trim', h: .35, d: .75 }); beltGrenades(k, S, { m: 'rubber' }) },
    } }),
  }),
}
