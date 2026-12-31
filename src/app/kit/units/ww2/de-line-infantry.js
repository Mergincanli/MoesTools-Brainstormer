// German line infantry: the grenadiers of the later war.
import { soldier, coats, trousers, wraps, helmets, shards, face, guns, gear, webbing } from './people.js'

export const models = {}

const late = { boots: { m: 'metal' }, m: 'main', to: 1.5, wear: wraps.anklets({ m: 'panel', strap: 'metal' }) }
// splinter cloth: sharp shards of brown and green that touch each other on sand
const SPLINTER = {
  helmet: [['frame', [[[-.5, .3], [.1, .16], [.55, .42], [.2, .62], [-.2, .55]], [[1.1, .62], [1.75, .5], [2.2, .8], [1.7, .97], [1.25, .9]], [[2.9, .22], [3.6, .34], [3.9, .6], [3.3, .72], [2.8, .5]], [[4.6, .7], [5.2, .6], [5.6, .82], [5.1, .97]]]],
    ['panel', [[[.2, .62], [.55, .42], [1.2, .34], [1.1, .62], [.7, .92], [.35, .84]], [[1.6, .2], [2.4, .3], [2.6, .56], [2.0, .62], [1.75, .48]], [[3.3, .72], [3.9, .6], [4.3, .78], [3.9, .97], [3.2, .95]], [[4.2, .26], [5.2, .2], [5.5, .44], [5.0, .58], [4.4, .5]], [[5.7, .66], [6.1, .6], [6.2, .9], [5.8, .96]]]]],
  roll: [['frame', [[-19, .1], [-11, .5], [-8, 1.4], [-13, 1.9], [-19, 1.3]]], ['panel', [[-11, .5], [-2, -.1], [3, .7], [-2, 1.5], [-8, 1.4]]], ['frame', [[5, .5], [13, -.1], [19, .5], [16, 1.5], [9, 1.6]]], ['panel', [[-17, -1.3], [-6, -.8], [-5, -.2], [-14, -.1]]], ['frame', [[-3, -1.3], [7, -1.0], [9, -.3], [2, 0]]], ['panel', [[10, -1.2], [19, -1.0], [18, -.2], [12, -.3]]]],
}

// The steel helmet under a cover of splinter cloth, short canvas gaiters over ankle boots instead of the high boots, a plain field blouse with flat pockets, two rows of three black pockets, the rolled tent cloth on the back, a stick grenade in the belt, and the Kar98k with its bolt bent down.
models['de-inf-grenadier-kar98k'] = {
  family: 'de-line-infantry', real: true,
  paint: { main: '#7d836c', panel: '#5f6b42', trim: '#b9a67c', frame: '#7a4a2c', metal: '#3f4042', rubber: '#6b7059', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: 'shoulder', gun: guns.kar98k, coat: coats.feldbluse(), legs: trousers(late),
    head(k) { face(k); helmets.stahlhelm(k, { cloth: 'trim', id: 72, dress(k, H) { for (const [m, l] of SPLINTER.helmet) shards(k, H, l, m, { id: 72 }) } }) },
    ...webbing.de({ stick: 1, roll: SPLINTER.roll, tentM: 'trim' }),
  }),
}

// The machine gunner: the MG 42 with its square slotted jacket and wide muzzle on a sling at his hip, a belt of brass cartridges around the neck, a pistol and the square tool box where the riflemen have pockets, the bare grey helmet.
models['de-inf-grenadier-mg42'] = {
  family: 'de-line-infantry', real: true,
  paint: { main: '#7d836c', panel: '#7e7a55', trim: '#c79a45', frame: '#7a4a2c', metal: '#3f4042', rubber: '#5d6455', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: 'hip', gun: guns.mg42, gunOptions: { legs: 'shut', belt: 26 }, coat: coats.feldbluse({ piping: 'metal', tabs: null }), legs: trousers(late),
    head(k) { face(k); helmets.stahlhelm(k) },
    ...webbing.de({ ammo: 'mg', spade: false, extra: { chest: (k, S) => gear.neckBelt(k, S) } }),
  }),
}
