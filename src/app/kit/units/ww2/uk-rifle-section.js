// British rifle sections: the ordinary infantry in battledress.
import { soldier, coats, trousers, wraps, helmets, face, guns, webbing } from './people.js'

export const models = {}

// The flat dish of a helmet under a net, a short blouse that ends at the belt, the large pocket on the left thigh, canvas anklets over black boots, two long box pouches on the chest, the small square pack high on the back, and the No. 4 with its snub of bare muzzle.
models['uk-inf-rifleman-no4'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#7d6a45', panel: '#4f5a38', trim: '#a89c6a', frame: '#80492a', metal: '#3f4041', rubber: '#7f8068', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: 'shoulder', gun: guns.no4, coat: coats.battledress(), legs: trousers({ m: 'main', fat: .03, to: 1.5, map: true, wear: wraps.anklets(), boots: { m: 'metal' } }),
    head(k) { face(k); helmets.mk2(k, { m: 'panel', cords: 'ink' }) }, ...webbing.uk({ mug: 'rubber', shovel: 'rubber' }),
  }),
}
