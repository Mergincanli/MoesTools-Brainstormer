// British officers: the captain in his trench coat and the lieutenant with the Sten. Also the revolver and the walking stick. Their dress is in uk-dress.js.
import { fin } from '../../forms.js'
import { soldier, face, guns, hand, hang, around, cm, BELT, STAND } from './people.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

// ---------------------------------------------------------------- what they carry
/** The Webley Mk IV revolver, 27 cm long: the barrel hangs on a strap over the big drum, a high blade in front, a latch and a cocked hammer behind, a grip that spreads below, the ring of the lanyard. */
export const webley = (() => { const s = 1.06; return { len: 27, grip: { at: [0, -6.7 * s, -6.7 * s], bar: [0, .91, .41], thick: 1.9 }, grip2: { at: [0, 0, 0], thick: 1.3 }, muzzle: 15 * s, draw(k, { m = 'metal', wood = 'frame' } = {}) {
  k.at(0, 0, 0, () => {
    const plate = (pts, th, slot = m, b = .2) => fin(k, pts, th, { m: slot, b })
    plate([[-4.4, 1.1], [3.4, 1.2], [6, .8], [14.6, .75], [15, .6], [15, -.75], [6.4, -.85], [4.4, -2.6], [3.4, -3], [2.6, .3], [-1.4, .3], [-1.6, -2.4], [-3, -2.6], [-4.4, -.6]], 1.7); plate([[-4, -2], [-1.4, -2.7], [3.8, -2.6], [3.6, -3.7], [-2, -4.2], [-4.4, -5], [-6.6, -3.6], [-6, -2]], 1.8)
    k.at(0, -1.05, -1.3, () => k.lathe([[0, 0], [1.75, 0], [1.9, .3], [1.9, 3.2], [1.6, 3.6], [0, 3.6]], { axis: 'z', n: 10, m })); k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; k.at(Math.sin(a) * 1.86, -1.05 + Math.cos(a) * 1.86, 1.2, () => k.box(.7, .2, 1.8, { m: 'ink', b: 0 }), [0, 0, -a]) } })
    plate([[12.4, .7], [14.6, .7], [14.4, 1.9], [13.4, 2.0]], .7, m, .1); plate([[-4.2, 1], [-3, 1], [-3, 2.2], [-3.8, 2.3]], 1.2, m, .1); plate([[-4.4, .2], [-6.4, 1.6], [-7.4, 1.6], [-6, .2], [-5, -2], [-4.4, -2]], .8, m, .1)
    plate([[-7, -2.6], [-4.2, -3.6], [-5.4, -7.6], [-6.4, -11], [-11, -11.4], [-9.4, -6.8]], 2.6, wood, .5); k.at(0, -12.2, -8.8, () => k.lathe([[1.1, -.25], [1.1, .25], [.6, .25], [.6, -.25]], { axis: 'x', n: 7, m }))
    k.tube([[0, -3.6, -2.2], [0, -6.6, -1.6], [0, -7.2, .6], [0, -6, 2.8], [0, -3.4, 3.2]], .36, { m, n: 5, step: 2 }); k.tube([[0, -3.6, 0], [0, -5.4, .5]], .3, { m, n: 4 })
  }, [0, 0, 0], s)
} } })()
/** An ash stick with a crook, in centimetres around the place of the hand, its foot l below. */
export const walkingStick = (k, { m = 'frame', tip = 'metal', l = 86 } = {}) => { k.lathe([[0, -l], [.95, -l], [1.0, -l + 4]], { n: 7, m: tip }); k.lathe([[.95, -l + 4], [1.15, -30], [1.35, 6]], { n: 7, m }); k.tube([[0, 5, 0], [0, 10, .4], [0, 13, 4], [0, 12.4, 8.4], [0, 9, 10]], 1.35, { m, n: 7, step: 3 }) }

/** The Sten Mk II with a web sling that hangs below it. */
export const stenSlung = { ...guns.sten, draw(k, o) { guns.sten.draw(k, o); D.webSling(k, { z0: -31, y0: -9, z1: 29, y1: -2.6, sag: 15, w: 2.6 }) } }

// ---------------------------------------------------------------- the men
// The captain of a company in France, winter of 1939 to 1940: the khaki peaked cap with its leather strap, the trench coat open at the neck over shirt and tie, three brass pips on each shoulder, battledress trousers in web anklets over brown boots. He leans on an ash stick, his left hand over its crook, the revolver above his belt, and looks along his line. A web belt with its two braces, which cross behind, the case of the revolver open and empty at his right hip, a small pouch at the left, field glasses; no long gun.
models['uk-inf-officer-captain'] = {
  family: 'uk-officers', real: true,
  paint: { main: '#9a8a63', panel: '#6b5d40', trim: '#a69d78', frame: '#5e3d2a', metal: '#393b3c', rubber: '#584d33', glow: '#ffffff', accent: '#d9a27f', ink: '#15120f', glass: '#b8954a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.12, .56, 1.5], rot: [.12, .02, 0], right: [-.6, -.8, -.9], free: true }, bones: { ...STAND, hip: [.54, 5.34], waist: 6.24, bow: 0, chest: .06 }, look: -.32,
    gun: webley, left: { at: [1.5, -1.6, .98], rot: [-.08, 0, .06], draw: k => cm(k, () => walkingStick(k, { l: 81 })), grip: { at: [0, .74, .2], bar: [0, 0, 1], thick: 1.5, back: [.35, 1, 0], pole: [.8, -.3, -1] }, swing: .2 },
    coat: D.trench(), legs: D.serge({ m: 'panel', boot: 'frame' }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'd', beard: ['clipped', .15], tired: .7 }); D.serviceCap(k) }, [.02, 0, -.04]),
    belt(k, S) { D.belt37(k, S, { d: 1.5 }); hang(k, S, BELT, around(S, BELT, -.22), () => D.pistolCase(k, { open: true }), { off: 1.6 }); hang(k, S, BELT + .16, around(S, BELT, .15), () => D.smallPouch(k), { off: 1.4 }) },
    chest(k, S) { D.straps37(k, S, { pack: false, x: .64, low: .1, d: 2 }); D.fieldGlasses(k, S, { d: 2.2, y: 1.2, neck: 1.45 }) },
    more: D.stance({ left: [.7, .14, .36], right: [.6, -.22, .3], tilt: .04, lean: -.05 }),
  }),
}

// The lieutenant who leads a platoon in Normandy, 1944: he looks round for his men and waves them on, his left hand high over his helmet, the Sten in his right hand, its butt at the hip. The dish helmet under its net, the collar of the blouse pressed open over shirt and tie, two pips on scarlet on each shoulder. No pack and no large pouches: field glasses on the breast, the small pouches for compass and cartridges at the ends of the braces, the revolver in its web case, the map in a folder at his left hip, the white cord of the whistle.
models['uk-inf-officer-lieutenant'] = {
  family: 'uk-officers', real: true,
  paint: { main: '#70603f', panel: '#54563a', trim: '#a69d78', frame: '#6b4429', metal: '#393b3c', rubber: '#a12c22', glow: '#ffffff', accent: '#d9a583', ink: '#15120f', glass: '#b0904a' },
  paints: { ca: { main: '#66623f', trim: '#9f9a70' } },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.27, .3, .88], rot: [-.24, .18, 0], right: [-.65, 0, -1], free: true }, bones: { hip: [.54, 5.24], waist: 6.14, foot: [.66, 1.2, -1.0], bow: .05, chest: .06 }, look: .5,
    left: { at: [2.12, 3.86, .5], rot: [-PI / 2 + .2, PI / 2 - .35, .1] }, hand: (k, q) => q.bar === 1.2 ? hand(k, { ...q, way: 'open' }) : hand(k, q),
    gun: stenSlung, coat: D.officerDress({ tie: 'main', badges(k, S, s) { if (u.army === 'ca') D.redPatch(k, S, s); else { D.title(k, S, s, { text: 'SUFFOLK', w: 7.6 }); D.thirdSign(k, S, s); D.strips(k, S, s, { y: -.74 }) } } }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: .3, tired: .7 }); D.mk2(k, { net: 'main' }) }, [-.03, 0, .05]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT, around(S, BELT, -.27), () => D.pistolCase(k), { off: 1.3 }); hang(k, S, BELT - .02, around(S, BELT, -.42), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }); hang(k, S, BELT - .1, around(S, BELT, .345), () => D.mapFolder(k, { w: 21, h: 25 }), { off: 2.2 })
    },
    chest(k, S) { D.straps37(k, S, { pack: false, x: .5, low: .3 }); k.mirror(() => hang(k, S, .26, .5, () => D.smallPouch(k), { off: .5 })); D.sling37(k, S, { w: 2.6, d: 1.6 }); D.whistleCord(k, S); D.fieldGlasses(k, S, { d: 2 }) },
    more: D.stance({ left: [.6, 1.3, .3], right: [.62, -.95, .3], tilt: -.03, lean: .05 }),
  }),
}
