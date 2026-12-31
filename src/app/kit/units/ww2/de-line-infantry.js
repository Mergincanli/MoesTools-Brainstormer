// German line infantry: the grenadiers of the later war.
import { soldier, STAND, coats, trousers, wraps, helmets, guns, button, strap, cm, CM } from './people.js'
import { cap43, carrySling, cartridgeBelt, chickenWire, fed, helmetBand, kit, tiredFace, tunic } from './de-dress.js'

export const models = {}

// The grenadier of Normandy, summer 1944: a dull helmet under chicken wire, the blouse of 1943 with six buttons and plain straight flaps, two chevrons, canvas gaiters over ankle boots, black pouches, bottle and bread bag right, mask tin and spade left, the assault pack with its pot and a roll of splinter cloth. The Kar98k at the ready, muzzle down.
models['de-inf-grenadier-kar98k'] = {
  family: 'de-line-infantry', real: true,
  paint: { main: '#767b69', panel: '#626652', trim: '#b7a67e', frame: '#74452b', metal: '#38393b', rubber: '#8a7d6c', glow: '#ffffff', accent: '#d9a986', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.8, 1.42, .5], rot: [.5, .3, 0], right: [-.6, -.9, -.5], left: [.5, -1, -.2] }, bones: { ...STAND, foot: [.66, .62, -.62], bow: .06 }, gun: guns.kar98k,
    coat: tunic({ year: 43, rank: 2, piping: 'trim', pipeLight: true }), legs: trousers({ m: 'main', to: 1.5, fat: .02, wear: wraps.anklets({ m: 'panel', strap: 'metal' }), boots: { m: 'metal', cap: false } }),
    head(k) { tiredFace(k, { who: 'b', beard: .8 }); helmets.stahlhelm(k, { m: 'panel', dress: (q, H) => chickenWire(q, H) }) },
    ...kit({ ammo: 'rifle', sling: false, zelt: 'back', tent: { m: 'trim', b: 'frame', g: 'panel' } }),
  }),
}

// The machine gunner, Russia, summer 1943: the blouse of 1942 with six buttons and pointed flaps but no pleats, one chevron, marching boots, a dull helmet with a strap around it for leaves. The MG 42 hangs on its sling over the left shoulder, the left hand on the folded legs, a belt of brass cartridges round the neck.
// No pouches for a rifle: the hard box for spare bolt and sight right of the buckle, the pistol left with its butt to the front, behind it the spade without a bayonet, the tent cloth rolled on the belt.
const HIP = { place: [-.92, .5, .74], rot: [.1, .24, 0], right: [-.32, -.5, -1], left: [.5, -1, -.1], palm: [-1, .1, 0] }
models['de-inf-grenadier-mg42'] = {
  family: 'de-line-infantry', real: true,
  paint: { main: '#717a68', panel: '#5e6450', trim: '#c79a45', frame: '#6b4430', metal: '#37383a', rubber: '#857866', glow: '#ffffff', accent: '#d6a580', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: HIP, gun: fed(guns.mg42), gunOptions: { legs: 'shut' }, bones: { foot: [.7, .95, -.8], bow: .1 }, look: .06,
    coat: tunic({ year: 42, rank: 1, piping: 'rubber', pipeLight: true }), legs: trousers({ m: 'main', to: .94, fat: .02, wear: wraps.jackboots({ m: 'metal', y: .92 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'a', beard: .5 }); helmets.stahlhelm(k, { m: 'panel', dress: (q, H) => helmetBand(q, H, { m: 'metal' }) }) },
    ...kit({ ammo: 'mg', sling: false, bayonet: false, zelt: 'belt', tent: { m: 'rubber', b: 'frame', g: 'panel' }, extra: { chest(k, S) { cartridgeBelt(k, S); carrySling(k, S, { pose: HIP, gun: guns.mg42, bones: { bow: .1 }, a: [2.6, 1, 27], b: [2.2, -2, -24] }) } } }),
  }),
}

/** The short blouse of 1944: it ends in a band at the waist like the British one, six buttons, two plain large pockets, the collar worn open. Give it as coat. */
export const blouse44 = ({ m = 'main', piping = null, stud = 'metal', fat = .05 } = {}) => {
  const C = coats.feldbluse({ m, open: true, piping, tabs: null, stud, long: .34, pockets: 2, fat })
  return { ...C, pelvis(k) { const S = C.pelvis(k); strap(k, S, [[-.2, 0], [-.2, Math.PI], [-.2, 2 * Math.PI]], 4.6, { m, h: .8, d: .1, seg: 8 }); for (const v of [.0, .16]) button(k, S, -.24, v, { m: stud, r: .9, d: .06 }); return S } }
}
/** A Panzerfaust carried over the left shoulder, its head up behind him, the hand on the end of the tube: give it to soldier() as left, with a pose that is free. head: its slot. */
export const faustOverShoulder = ({ head = 'panel', at = [.84, 1.22, 1.3], rot = [-.62, Math.PI - .06, 0], hold = -39 } = {}) => {
  const r = rot[0], a = rot[1], z = [Math.sin(a) * Math.cos(r), -Math.sin(r), Math.cos(a) * Math.cos(r)]
  return { at: at.map((x, i) => x - z[i] * hold * CM), rot, swing: .02, draw: k => cm(k, () => guns.panzerfaust.draw(k, { head })), grip: { at: [0, 0, hold * CM], bar: [0, 0, 1], back: [-.95, -.3, 0], pole: [.9, -1, -.1] } }
}
/** A rifle carried level at the end of the arm, the hand before its magazine: give it as gun, with the pose TRAIL. */
export const atTheTrail = g => ({ ...g, trigger: false, grip: { at: [0, -3.4, 11], bar: [0, 0, 1], thick: 2.6 } })
/** Right arm down with the rifle at the trail, the left hand free for something else (soldier({ left })). */
export const TRAIL = { place: [-1.42, -.72, .46], rot: [-.06, .1, 0], right: [-1, -.1, -.7], free: true }

// The Volksgrenadier of the last winter, past forty: the peaked cloth cap with two buttons, the short brown blouse of 1944 with its wide band at the waist and the collar open over a grey shirt, field grey trousers of another cloth over canvas gaiters. One set of pouches, no straps, the folding spade with the bayonet, the bread bag.
// A Panzerfaust lies over his left shoulder with its head behind him, the Kar98k hangs level in his right hand.
models['de-inf-volksgrenadier'] = {
  family: 'de-line-infantry', real: true,
  paint: { main: '#73674a', panel: '#ab935c', trim: '#8d8465', frame: '#6d4632', metal: '#38393b', rubber: '#6c7065', glow: '#ffffff', accent: '#d3a483', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: TRAIL, gun: atTheTrail(guns.kar98k), left: faustOverShoulder(), bones: { ...STAND, foot: [.66, .7, -.6], bow: .05 }, look: -.16,
    coat: tunic({ year: 44, open: true, inner: 'rubber', tabs: 'rubber', eagle: 'rubber', eagleOn: 'rubber', piping: 'rubber', pipeLight: true }), legs: trousers({ m: 'rubber', fat: .04, to: 1.48, puff: .07, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) }),
    head(k) { tiredFace(k, { who: 'c', beard: .45, tired: 1.3, moustache: true, hair: 'metal' }); k.at(0, -.05, .1, () => cap43(k, { m: 'rubber' }), [-.13, 0, .05], 1.05) },
    ...kit({ ammo: 'rifle', ammoSides: [-1], straps: false, tin: false, spade: 'folding', canvas: 'trim' }),
  }),
}
