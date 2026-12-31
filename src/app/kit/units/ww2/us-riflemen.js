// US riflemen: the ordinary infantry of the rifle squad.
import { soldier, coats, trousers, wraps, helmets, face, guns, webbing } from './people.js'

export const models = {}

// The deep round helmet with its net, a light field jacket over brown wool trousers, tall laced leggings of canvas, ten pockets around the belt, the long haversack with its shovel, and the Garand with a hand guard almost to the muzzle.
models['us-inf-rifleman-garand'] = {
  family: 'us-riflemen', real: true,
  paint: { main: '#9c9468', panel: '#6b5638', trim: '#b3a578', frame: '#7c4527', metal: '#4b4d4c', rubber: '#5a5c3a', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, { pose: 'shoulder', gun: guns.garand, coat: coats.fieldJacket(), legs: trousers({ wear: wraps.leggings() }), head(k) { face(k); helmets.m1(k, { cords: 'ink' }) }, ...webbing.us({ bandolier: true }) }),
}
