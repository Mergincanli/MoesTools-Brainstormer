// British officers: the captain in his trench coat, the lieutenant with the Sten and the airborne lieutenant in the smock. Also the revolver, the walking stick, the Sten Mk V and field glasses for the hand. Their dress is in uk-dress.js.
import { fin } from '../../forms.js'
import { soldier, face, guns, hand, hang, around, cm, ribbon, strap, patch, BELT, STAND } from './people.js'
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
export const stenSlung = { ...D.sten2, draw: (k, o) => D.sten2.draw(k, { strap: 'trim', sag: 15, ...o }) }

/** The Sten Mk V of the airborne troops, 76 cm long: the pipe and the magazine of the others, a wooden butt with a steel plate, a wooden pistol grip, the foresight of the rifle between two ears just behind the muzzle, a loose web sling. m: steel, wood: their slots, strap: that of the sling or null. */
export const sten5 = { len: 76, butt: [0, -6.6, -34.6], grip: { at: [0, -9.0, -6.3], bar: [0, .93, .37], thick: 1.9 }, grip2: { at: [0, -.4, 27.6], bar: [.2, 0, 1], thick: 2.7 }, muzzle: 43, draw(k, { m = 'metal', wood = 'frame', strap = 'trim', sag = 13 } = {}) {
  const side = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b })
  k.lathe([[0, -11], [2.2, -11], [2.45, -10.6], [2.45, 23], [2.2, 23.2], [2.6, 23.6], [2.6, 32], [1.6, 32.8], [1.0, 33], [1.0, 37.2], [1.5, 37.4], [1.5, 40.6], [1.0, 40.8], [1.0, 43], [.6, 43], [.6, 42], [0, 42]], { axis: 'z', n: 14, m }); side([[-6, -1.6], [9, -1.6], [9, -4.8], [-6, -4.8]], 2.8)
  k.at(6.4, 0, 20.4, () => { k.at(-2.6, 0, 0, () => k.box(4.6, 3.6, 6.4, { m, b: .5 })); k.at(8.4, 0, 0, () => k.box(18, 2.4, 3.6, { m, b: .3 })) }, [0, .02, -.02]); k.one(() => { for (const a of [.6, 2.1, 3.7, 5.2]) k.at(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 28, () => k.lathe([[.9, .36], [0, .36]], { n: 7, m: 'ink' }), [0, 0, a - PI / 2]) })
  k.at(-2.46, .9, 6, () => k.box(.2, 1, 14, { m: 'ink', b: 0 })); k.at(-3.4, .4, 9.6, () => k.box(2.2, 1.1, 1.3, { m, b: .2 })); k.tube([[0, -4.6, 5], [0, -7.6, 4.4], [0, -8.2, 1.6], [0, -7.4, -2], [0, -5, -2.8]], .36, { m, n: 5, step: 2 }); k.tube([[0, -4.6, 0], [0, -6.8, .6]], .32, { m, n: 4 })
  side([[-34, -.9], [-24, -.7], [-13, -1.1], [-10.4, -1.6], [-10.4, -4.4], [-14, -4.9], [-22, -7.2], [-34, -12.4]], 3.8, wood, .9); side([[-34.9, -.8], [-33.9, -.7], [-33.9, -12.6], [-34.9, -12.7]], 4.0, m, .2); side([[-8.4, -4.7], [-3.4, -4.7], [-4.2, -7.6], [-6.2, -13.6], [-8, -14.6], [-10.8, -13.6], [-9, -8.6]], 3.1, wood, .9)
  k.mirror(() => k.at(1.15, 0, 0, () => side([[37.8, .9], [40.4, .9], [40.0, 4.3], [38.4, 4.3]], .5, m, .1))); k.at(0, 2.4, 39.1, () => k.box(.4, 2.2, 1.2, { m, b: 0 })); k.at(0, 3.1, -9.4, () => k.box(2.1, 1.8, 1, { m, b: .2 })); if (strap) D.webSling(k, { m: strap, z0: -30, y0: -10.4, z1: 29, y1: -2.6, sag, w: 2.6 })
} }
/** Field glasses in the hand, 6 by 30, in centimetres around their hinge: he looks along +Z. Hold them at the left barrel: grip { at: [CM * 3.4, 0, 0], bar: [0, 0, -1], thick: 2.6, back: [1, .2, 0] }. Their strap is drawn on his chest: heldStrap. m: black. */
export const glasses = (k, { m = 'metal' } = {}) => {
  k.mirror(() => k.at(3.5, 0, 0, () => { k.lathe([[0, -5.4], [1.9, -5.4], [2.0, -4.4], [1.5, -4], [1.5, -2.8], [2.2, -2.4], [2.2, 1.4], [2.6, 2], [2.9, 7.2], [2.75, 7.9], [2.3, 7.9], [2.2, 7.2], [0, 7.2]], { axis: 'z', n: 12, m }); k.at(-1.2, 0, -.5, () => k.box(3, 4, 3.6, { m, b: .6 })); k.at(0, 0, 7.3, () => k.lathe([[2.2, 0], [0, .1]], { axis: 'z', n: 10, m: 'ink' })) }))
  k.at(0, 0, 0, () => k.lathe([[0, -3], [.7, -3], [.7, 4.4], [0, 4.4]], { axis: 'z', n: 7, m }))
  k.mirror(() => k.at(5.9, 0, -2.6, () => k.box(.8, 1.3, 1.9, { m, b: .2 })))
}
/** The leather strap of glasses() in a hand: from the lug of each barrel it sags to the breast and goes round his neck under the collar. at, rot: as of the hand that holds them, bones: as given to soldier(), low: how deep it sags, d: how far off the cloth. For chest(k, S). */
export const heldStrap = (k, S, { at, rot, bones, low = .8, d = 1, m = 'frame' }) => { for (const s of [1, -1]) { const A = D.toChest({ place: at, rot }, bones, [s * 6.2, -.3, -2.6]), E = S(S.to(1.66), s * .36), mid = f => A.map((x, i) => x + (E[i] - x) * f - (i === 1 ? low * 4 * f * (1 - f) : 0) + (i === 2 ? .16 * Math.sin(f * PI) : 0)); D.overShoulder(k, S, [{ at: A, n: [s, 0, .3] }, { at: mid(.2), n: [s, 0, .5] }, { at: mid(.5), n: [s * .6, 0, 1] }, { at: mid(.8), n: [s * .2, .2, 1] }, [1.72, s * .38], [1.94, s * .52], [2.1, s * .7], [2.22, s * 1.0]], 1.1, { m, h: .32, d, seg: 4, under: true }) } }
/** The badge of a light infantry regiment for beret({ badge: null }), drawn after it in the same frame: a small bugle horn that hangs from a bow of cords, over the left eye. m: its slot. */
export const bugleBadge = (k, { m = 'glass' } = {}) => cm(k, () => k.at(4.35, 20.6, 9.7, () => k.one(() => { k.tube([[-1.5, .1, 0], [-1.2, -1.1, .1], [0, -1.6, .15], [1.2, -1.2, .1], [1.7, .2, 0]], .42, { m, n: 5, step: 2 }); k.at(-1.55, .5, 0, () => k.lathe([[.4, -.5], [.8, .5], [0, .5]], { n: 7, m })); k.at(0, 1.6, .05, () => k.box(1.7, .8, .5, { m, b: .1 })); k.mirror(() => k.at(.75, .5, .05, () => k.box(.35, 1.9, .4, { m, b: 0 }), [0, 0, .5])) }), [-.16, .39, 0]))

// ---------------------------------------------------------------- the men
// The captain of a company in France, winter of 1939 to 1940: the khaki peaked cap with its leather strap, the trench coat open at the neck over shirt and tie, three brass pips on each shoulder, battledress trousers in web anklets over brown boots. He leans on an ash stick, his left hand over its crook, the revolver above his belt, and looks along his line. A web belt with its two braces, which cross behind, the case of the revolver open and empty at his right hip, a small pouch at the left, field glasses; no long gun.
models['uk-inf-officer-captain'] = {
  family: 'uk-officers', real: true,
  paint: { main: '#9a8a63', panel: '#6b5d40', trim: '#a69d78', frame: '#5e3d2a', metal: '#393b3c', rubber: '#584d33', glow: '#ffffff', accent: '#d9a27f', ink: '#15120f', glass: '#b8954a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.12, .48, 1.43], rot: [-.06, -.1, .03], right: [-.38, -.55, -.75], palm: [-.83, -.42, .36], free: true }, bones: { ...STAND, hip: [.54, 5.34], waist: 6.24, bow: 0, chest: .06 }, look: -.32,
    gun: { ...webley, grip: { ...webley.grip, bar: [-.3, .89, .35], fixed: true } }, left: { at: [1.7, -1.6, .69], rot: [-.09, -.56, .04], draw: k => cm(k, () => walkingStick(k, { l: 81 })), grip: { at: [0, .74, .2], bar: [-.28, .32, .91], thick: 1.5, back: [.74, .67, -.01], pole: [.12, -.16, -.98], fixed: true }, swing: .2 },
    coat: D.trench(), legs: D.serge({ m: 'panel', boot: 'frame' }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'd', beard: ['clipped', .15], tired: .7 }); D.serviceCap(k) }, [.02, 0, -.04]),
    belt(k, S) { D.belt37(k, S, { d: 1.9 }); hang(k, S, BELT, around(S, BELT, -.22), () => D.pistolCase(k, { open: true }), { off: 1.6 }); hang(k, S, BELT + .16, around(S, BELT, .15), () => D.smallPouch(k), { off: 1.4 }) },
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
    pose: { place: [-1.27, .3, .88], rot: [-.24, .18, 0], right: [-.07, -.22, -.97], palm: [-.88, -.36, -.3], free: true }, bones: { hip: [.54, 5.24], waist: 6.14, foot: [.66, 1.2, -1.0], bow: .05, chest: .06 }, look: .5,
    left: { at: [2.11, 3.9, .52], rot: [.07, .01, -.06], grip: { at: [0, 0, 0], bar: [-1, -.09, 0], back: [.02, -.26, -.97], pole: [.63, -.55, .54], thick: 2, fixed: true } }, hand: (k, q) => hand(k, q.trigger ? q : { ...q, bar: 2, way: 'open' }),
    gun: { ...stenSlung, grip: { ...stenSlung.grip, bar: [-.38, .92, .1], fixed: true } }, coat: D.officerDress({ tie: 'main', badges(k, S, s) { if (u.army === 'ca') D.redPatch(k, S, s); else { D.title(k, S, s, { text: 'SUFFOLK', w: 7.6 }); D.thirdSign(k, S, s); D.strips(k, S, s, { y: -.74 }) } } }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: .3, tired: .7 }); D.mk2(k, { net: 'main' }) }, [-.03, 0, .05]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT, around(S, BELT, -.27), () => D.pistolCase(k), { off: 1.3 }); hang(k, S, BELT - .02, around(S, BELT, -.42), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }); hang(k, S, BELT - .1, around(S, BELT, .345), () => D.mapFolder(k, { w: 21, h: 25 }), { off: 2.2 })
    },
    chest(k, S) { D.straps37(k, S, { pack: false, x: .5, low: .3 }); k.mirror(() => hang(k, S, .26, .5, () => D.smallPouch(k), { off: .5 })); D.sling37(k, S, { w: 2.6, d: 1.6 }); D.whistleCord(k, S); D.fieldGlasses(k, S, { d: 2, over: 1.5 }) },
    more: D.stance({ left: [.6, 1.3, .3], right: [.62, -.95, .3], tilt: -.03, lean: .05 }),
  }),
}

const AIRBONES = { ...STAND, hip: [.54, 5.3], waist: 6.2, bow: -.03, chest: .12 }, GLASSES = { at: [.55, 2.62, 1.6], rot: [-.12, .3, .05] }
// The lieutenant of a platoon that came by glider, Normandy, June 1944, light infantry of the 6th Airborne Division: he stands at his ease, has just let the field glasses sink from his eyes and looks up after an aircraft; the Sten Mk V stands with its wooden butt on his right hip, muzzle up. The maroon beret with the bugle horn over the left eye, shirt and tie in the open neck of the painted smock, two pips on its shoulder straps and no badge on its sleeves, its tail hanging loose behind, a web belt over it with the revolver, the case of the glasses and the bottle, the map in a folder at his left hip.
models['uk-inf-officer-assault'] = {
  family: 'uk-officers', real: true,
  paint: { main: '#a48e5c', panel: '#59633f', trim: '#a29b74', frame: '#6b583b', metal: '#37393b', rubber: '#6d2531', glow: '#ffffff', accent: '#dba884', ink: '#15120f', glass: '#b9a468' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-1.0, 0, .72], rot: [-.6, .02, 0], right: [-.34, -.74, -.58], palm: [-1, .02, -.04], free: true }, bones: AIRBONES, look: .42,
    gun: { ...sten5, grip: { ...sten5.grip, bar: [0, .9, .43], fixed: true } }, left: { ...GLASSES, draw: k => cm(k, () => glasses(k)), grip: { at: [.2, 0, 0], bar: [0, 0, -1], thick: 2.6, back: [1, .2, 0], pole: [.6, -1, -.1] }, swing: 0 },
    coat: D.denison({ gathers: false }), legs: D.serge({ m: 'frame', stud: 'metal' }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'd', beard: .25, tired: .6, look: .1 }); D.beret(k, { badge: null }); bugleBadge(k) }, [-.2, 0, -.05]),
    belt(k, S) {
      D.belt37(k, S, { d: .9 }); hang(k, S, BELT, around(S, BELT, -.2), () => k.at(0, 0, 0, () => D.pistolCase(k), [-.26, 0, 0]), { off: 2.6 }); hang(k, S, BELT, around(S, BELT, .17), () => k.at(0, 0, 0, () => D.glassCase(k), [-.16, 0, 0]), { off: 1.8 }); hang(k, S, BELT - .02, around(S, BELT, -.38), () => D.bottle37(k, { m: 'frame' }), { off: 1.4 })
      hang(k, S, BELT - .1, around(S, BELT, .31), () => k.at(0, 0, 0, () => D.mapFolder(k, { w: 21, h: 25 }), [-.2, 0, 0]), { off: 3 })
    },
    chest(k, S) { D.shirtTie(k, S, { shirt: 'trim', tie: 'frame', to: 1.84 }); D.pips37(k, S, 2, { m: 'trim', back: null, mid: 'frame', r: 1.6, d: .12 }); D.sling37(k, S, { w: 2.6, d: 2.2, low: .0 }); heldStrap(k, S, { ...GLASSES, bones: AIRBONES, d: 1.1 }) },
    more: D.stance({ left: [.72, .5, .3], right: [.6, -.35, .35], tilt: .04, lean: -.04 }),
  }),
}
