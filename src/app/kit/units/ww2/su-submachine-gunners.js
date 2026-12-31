// Soviet submachine gunners: whole companies armed with the PPSh.
import { soldier, coats, trousers, wraps, helmets, face, guns, webbing } from './people.js'

export const models = {}

// The plain round helmet, a long tunic with a standing collar and shoulder boards edged in red, breeches in high black boots, a brown leather belt with a round drum pouch and the small spade, the tent cape rolled over the shoulder, and the PPSh-41 with its drum.
models['su-inf-smg-regular'] = {
  family: 'su-submachine-gunners', real: true,
  paint: { main: '#9a8c5e', panel: '#757250', trim: '#a5342b', frame: '#7a4529', metal: '#3d3e40', rubber: '#555f42', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: 'hip', gun: guns.ppsh41, gunOptions: { strap: 'frame' }, coat: coats.gymnasterka(), legs: trousers({ m: 'main', fat: .03, to: .62, puff: .1, wear: wraps.jackboots(), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { face(k); helmets.ssh40(k, { web: 'frame' }) }, ...webbing.su({ cape: true }),
  }),
}
