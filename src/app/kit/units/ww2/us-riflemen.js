// US riflemen: the ordinary infantry of the rifle squad.
import { soldier, guns } from './people.js'
import { bandolier, canteen, cartridgeBelt, fieldFace, fieldJacket41, firstAid, haversack, helmetM1, ivy, packStraps, woolTrousers } from './us-dress.js'

export const models = {}

// A private of the Fourth Infantry Division in the hedgerows of Normandy, June 1944: the deep round helmet under a net, the light field jacket open over a brown wool shirt, brown wool trousers, tall laced leggings of canvas, ten pockets around the belt, the long haversack with its shovel, a cloth bandolier, the ivy leaves on his left shoulder, and the Garand at the low ready.
models['us-inf-rifleman-garand'] = {
  family: 'us-riflemen', real: true,
  paint: { main: '#97936b', panel: '#6b5837', trim: '#ab9a6a', frame: '#5e402c', metal: '#494b4a', rubber: '#50543a', glow: '#ffffff', accent: '#dba986', ink: '#15120f', glass: '#3a6434' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.85, 1.6, .24], rot: [.46, .2, 0], right: [-1, -.55, .1], left: [.3, -1, -.1] }, bones: { foot: [.7, 1.0, -.8], bow: .08 }, look: -.02,
    gun: { ...guns.garand, grip2: { at: [0, -1.8, 22], thick: 2.6 } }, coat: fieldJacket41({ patchOn: (k, S) => ivy(k, S, { leaf: 'glass' }) }), legs: woolTrousers(),
    head(k) { fieldFace(k, { who: 'a' }); helmetM1(k, { net: 'trim' }) },
    belt(k, S) { cartridgeBelt(k, S); canteen(k, S); firstAid(k, S) },
    chest(k, S) { packStraps(k, S); bandolier(k, S) },
    back: (k, S) => haversack(k, S),
  }),
}
