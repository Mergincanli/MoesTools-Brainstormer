// US Rangers and raiders and the First Special Service Force. Also the bazookas M1A1 and M9 and the bag for their rockets, the blackened face, paint brushed over a helmet, the mountain trousers, the knife V-42 and the folding shovel of 1943, for whoever carries them.
import { BELT, around, guns, hang, lay, ribbon, sack, soldier, strap, surf, trousers } from './people.js'
import { fin, lerp } from '../../forms.js'
import { canteen, cartridgeBelt, chevron, fieldFace, fieldJacket41, firstAid, haversack, helmetM1, holster, jumpBoots, maskBag, mk2, packStraps, painted, pistolBelt, pistolPouch, rangers, beltEnds, sewn, slingStrap, softPocket, suspenders, toned, trenchKnife, woolTrousers } from './us-dress.js'
import { sprayed } from './us-airborne.js'

export { assaultMask } from './us-dress.js'

export const models = {}
const PI = Math.PI

/** What both launchers are made of: turned parts, boxes and bent wire, in centimetres; the pipe lies along Z, its middle on the axis. */
const parts = (k, m) => ({ turn: (prof, slot = m, n = 14) => k.lathe(prof, { axis: 'z', n, m: slot }), box: (x, y, z, w, h, l, slot = 'metal', b = .2, rot) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }), rot), wire: (P, r = .4, slot = 'metal') => k.tube(P, r, { m: slot, n: 5, step: 1 }) })
/**
 * The bazooka M1A1, as the Rangers have it on the colour photographs of June 1944: 1.38 m of pipe in one piece, a grip of brown wood with a guard of wire around its trigger, a board of brown wood behind it that stands against the shoulder, a sleeve of sheet on the pipe where the cheek lies,
 * a frame of wire behind the breech, two small frames at the left as sights, and a wide shade of sheet metal on the muzzle against the sparks, which falls back like that of a lamp. m: the slot of the pipe.
 */
export const m1a1 = { len: 138, grip: { at: [0, -9.6, 0], bar: [0, 1, .04], thick: 2.0 }, grip2: { at: [0, -3.6, 13], thick: 3.4, pole: [.3, -1, .1] }, muzzle: 52, shoulder: -39, r: 3.4, draw(k, { m = 'panel', sling = true, shade = true } = {}) {
  const { turn, box, wire } = parts(k, m)
  turn([[2.9, -79], [3.4, -79], [3.4, 52], [2.9, 52]]); k.lathe([[0, 50.6], [2.95, 50.6]].reverse(), { axis: 'z', n: 12, m: 'ink' }); k.lathe([[0, -78], [2.95, -78]], { axis: 'z', n: 12, m: 'ink' })
  // the sleeve where the cheek lies, the bands, the winding of wire near the breech
  turn([[3.4, -40], [3.85, -39.8], [3.85, 7.6], [3.4, 7.8]]); for (const z of [-38.6, -13, 6.4]) turn([[3.85, z - .5], [4.1, z - .4], [4.1, z + .4], [3.85, z + .5]]); turn([[3.4, -66], [3.75, -65.8], [3.75, -50.2], [3.4, -50]])
  // the shade on the muzzle with the screw that clamps it
  if (shade) { turn([[3.4, 48.6], [10.7, 43.4], [11, 43.8], [4.0, 49.4], [4.0, 52.2], [3.3, 52.4]], m, 22); box(0, -4.5, 51, 1.8, 1.6, 1.4) }
  // the frame of wire behind the breech, the catch and the contact on the pipe
  turn([[5.6, -85.6], [6.3, -85.3], [6.3, -84.5], [5.6, -84.2]], 'metal', 16); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => wire([[0, 3.5, -76], [0, 4, -80], [0, 5.9, -84.8]], .42), [0, 0, i / 4 * 2 * PI + PI / 4]); box(0, 3.9, -72, 2.2, 1.5, 6); box(2.4, 2.9, -58, .7, .7, 26, 'metal', 0)
  // the grip, its trigger and guard, the board for the shoulder
  fin(k, [[-1.9, -3.2], [2.1, -3.2], [2.2, -14.6], [1.4, -15.6], [-1.4, -15.6], [-2.2, -14.6]], 3.3, { m: 'frame', b: .7 }); wire([[0, -4.6, 2], [0, -5, 5.6], [0, -10.4, 5.4], [0, -11.8, 2]], .34); wire([[0, -5.4, 2], [0, -7.8, 3.2]], .4); wire([[0, -15.4, 0], [0, -17, -.8], [0, -15.4, -1.6]], .3)
  fin(k, [[-10.6, -3.4], [-38, -3.4], [-38.6, -14.6], [-36.8, -16.6], [-31, -15.8], [-25, -12.8]], 3.6, { m: 'frame', b: .7 }); k.mirror(() => { for (const [z, y] of [[-17.6, -5.2], [-26, -5.4], [-34, -6]]) k.at(1.8, y, z, () => k.lathe([[.8, 0], [.6, .3], [0, .3]], { axis: 'x', n: 7, m: 'metal' })) })
  // the two sights at the left
  for (const [z, h] of [[4.4, 5.4], [44, 6]]) { box(3.5, 1.4, z, 1.2, 2.2, 2.6); wire([[4.4, 1, z], [4.4, h, z], [7.4, h, z], [7.4, 2, z], [4.4, 1.6, z]], .26) }
  if (sling) ribbon(k, Array.from({ length: 9 }, (_, i) => { const t = i / 8, z = lerp(-70, -1, t), y = -3.6 - 13 * t ** 1.4 - Math.sin(t * PI) * 9; return [[0, y, z], [0, 1, 0]] }), 2.8, .4, { m: 'trim' })
} }
/** The bazooka M9 of 1944: 1.55 m of pipe that comes apart in its middle, a small flare at the muzzle that is part of the pipe, a guard of wire around the breech, a grip and a trigger box of metal, and a bent iron bar for the shoulder instead of wood. m: the slot of the pipe. */
export const m9 = { len: 155, grip: { at: [0, -9.4, 0], bar: [0, 1, .06], thick: 1.9 }, grip2: { at: [0, -4.2, 18], thick: 3.4, pole: [.3, -1, .1] }, muzzle: 74, shoulder: -26, r: 3.7, draw(k, { m = 'panel', sling = true } = {}) {
  const { turn, box, wire } = parts(k, m)
  turn([[3.1, -73], [3.7, -73], [3.7, 3]]); turn([[3.6, 6], [3.6, 69], [4.0, 71.4], [5.2, 74.2], [5.0, 74.6], [3.1, 71]]); k.lathe([[0, 70.6], [3.2, 70.6]].reverse(), { axis: 'z', n: 12, m: 'ink' }); k.lathe([[0, -72.4], [3.2, -72.4]], { axis: 'z', n: 12, m: 'ink' })
  // the coupling in the middle with its lever, the bands
  turn([[3.7, 2], [4.5, 2.2], [4.5, 7.4], [3.6, 7.6]], 'metal'); box(-1.6, 4.8, 4.4, 4.6, 1, 2.4); for (const z of [-64, -46]) turn([[3.7, z - 1], [4.2, z - .8], [4.2, z + .8], [3.7, z + 1]], 'metal')
  // the wire guard of the breech
  turn([[5.9, -81], [6.7, -80.6], [6.7, -79.2], [5.9, -78.8]], 'metal', 16); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => wire([[0, 3.7, -71], [0, 4.4, -75], [0, 6.2, -79.8]], .6), [0, 0, i / 4 * 2 * PI + .3])
  // the grip, its trigger, the box of the magneto, the bar that stands against the shoulder
  fin(k, [[-2.3, -3.2], [2.3, -3.2], [2, -16], [-2.2, -16]], 3.2, { m: 'metal', b: .5 }); wire([[0, -4, 2.6], [0, -7.4, 5.4], [0, -11.4, 5], [0, -12.6, 2]]); box(0, -6, -11, 3.4, 5.2, 8.4); box(0, -4.2, -11, 4.4, 1.6, 11)
  k.mirror(() => wire([[1.5, -3.4, -46], [1.6, -5, -38], [1.6, -8.4, -29], [1.6, -16, -25.4], [0, -17.4, -24.6]], .62)); k.mirror(() => wire([[0, -17.4, -24.6], [1.6, -15.4, -24], [1.6, -3.4, -22.8]], .62))
  // the sight at the left, the catch for the sling, the sling
  box(4.6, 1.8, 11, 1.4, 4.4, 5); box(5.4, 2.6, 11, .6, 3, 3.4, 'ink', 0); box(0, -4.6, 61, 1.6, 1.8, 2.6)
  if (sling) ribbon(k, Array.from({ length: 9 }, (_, i) => { const t = i / 8, z = lerp(-70, 1, t), y = -4 - 12 * t ** 1.4 - Math.sin(t * PI) * 9; return [[0, y, z], [0, 1, 0]] }), 2.8, .4, { m: 'trim' })
} }
/** The rocket of the bazooka, 55 long, its nose up at y = 0. m: its steel. */
export const bazookaRocket = (k, { m = 'panel' } = {}) => { k.lathe([[0, -26], [1.8, -26], [2.9, -20], [2.9, -5], [2.2, -1.6], [0, 0]], { n: 9, m }); k.lathe([[1.5, -54], [1.6, -26]], { n: 7, m }) }
/** The canvas bag for three rockets, tall, soft and open above: it is wide below, falls in folds and is bound along its mouth; the noses of the rockets look out. Its sling is slingStrap() of us-dress.js. In centimetres from the middle of its mouth. */
export const rocketBag = (k, { m = 'trim', rocket = 'panel', w = 23, h = 44, d = 11 } = {}) => {
  const R = [[0, .5, .42], [.07, .53, .5], [.3, .53, .52], [.6, .49, .47], [.85, .47, .44], [1, .5, .46]], row = p => { const s = p * 5, i = Math.min(4, Math.floor(s)); return R[i].map((x, j) => lerp(x, R[i + 1][j], s - i)) }
  const at = (p, q, e = 0) => { const [y, a, b] = row(p), v = q * 2 * PI, c = Math.cos(v), s = Math.sin(v), r = (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (-1 / 3.4), f = 1 + .045 * Math.sin(v * 5 + y * 5) * Math.sin(y * PI) + .03 * Math.sin(v * 3 - y * 9) * Math.sin(y * PI); return [s * r * (w * a * f + e), (y - 1) * h + (y < .02 ? 1.2 * (1 - r * .5) : 0), d * .52 + c * r * (d * b * f + e)] }
  surf(k, (p, q) => at(1 - p, q), { m, ps: 10, qs: 28 }); k.at(0, -h, d * .52, () => k.lathe([[w * .3, 0], [0, -.2]], { n: 10, m }), [0, 0, 0], [1.5, 1, .75])
  // the bound edge of its mouth, and the dark inside
  surf(k, (p, q) => at(1 - p * .1, q, .5 * Math.sin(p * PI) + .05), { m, ps: 3, qs: 28 }); surf(k, (p, q) => { const o = at(1, q); return [o[0] * (1 - p), o[1] - 1.5 * p, lerp(o[2], d * .5, p)] }, { m: 'ink', ps: 1, qs: 20 })
  for (const [x, z, y, t] of [[-5.6, 4.4, 8.4, .07], [.6, 7.4, 6.2, -.03], [6.2, 4.2, 7.6, -.09]]) k.at(x, y, z, () => k.lathe([[2.9, -11], [2.9, -5], [2.2, -1.6], [.7, -.2], [0, 0]], { n: 9, m: rocket }), [0, 0, t])
  // the tabs of the sling at both ends of the mouth
  for (const e of [1, -1]) k.at(e * (w * .5 - .2), -4.5, d * .5, () => k.box(1.2, 10, 3.8, { m, b: .2 }))
}
/** The orange lozenge with the black number of the battalion, painted low on the back of a Ranger's helmet above the strap: give it to helmetM1 as dress. n: '2' or '5', null for none. bar: the slot in whose light tone the short level bar of a sergeant lies under it, null for none. */
export const lozenge = (k, H, { m = 'trim', n = '2', t = .6, w = 9.6, h = 6.4, bar = null } = {}) => { const B = painted(k, H, PI, t); B.area([[-w / 2, 0], [0, -h / 2], [w / 2, 0], [0, h / 2]], m, .02); if (n) B.text(n, 0, 0, 3.2, 'ink', .14, { w: .62, thick: .22 }); if (bar) toned(k, { [bar]: [bar, 'light'] }, () => B.area([[-3.1, -h / 2 - 2.3], [3.1, -h / 2 - 2.3], [3.1, -h / 2 - .5], [-3.1, -h / 2 - .5]], bar, .03)) }

// A private first class of the 2nd Ranger Battalion on the bluffs over Omaha Beach, 6 June 1944, his feet braced, about to fire: the M1A1 bazooka on his shoulder, one long dark pipe with a grip and a shoulder board of brown wood, a wide shade of sheet metal at the muzzle and a frame of wire at the breech; the bare deep helmet with the orange lozenge low on its back, a light field jacket with the blue diamond, brown wool trousers over tall laced boots. The black bag of the assault gas mask on his breast, the haversack behind, a pistol, a tall canvas bag with rockets.
models['us-inf-ranger-bazooka'] = {
  family: 'us-raiders', real: true,
  paint: { main: '#a4996f', panel: '#67583a', trim: '#e67c16', frame: '#6a412d', metal: '#42433f', rubber: '#4d5138', glow: '#e67c16', accent: '#d39d78', ink: '#15120f', glass: '#1f4796' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.82, 2.4, .02], rot: [-.03, .03, 0], right: [-1.5, -1.23, .1], left: [1.5, -1.25, 0], palm: [-.87, -.13, .48], palm2: [-.42, -.91, 0] }, gun: { ...m1a1, grip: { ...m1a1.grip, bar: [-.13, .99, .04] }, grip2: { ...m1a1.grip2, back: [-.42, -.91, 0], pole: [1.5, -1.25, 0] } }, gunOptions: { m: 'rubber', sling: false }, bones: { foot: [.86, 1.3, -1.02], waist: 5.72, hip: [.55, 4.82], chest: .55, bow: .04, neck: 2.28, headZ: .3 }, look: .03,
    coat: fieldJacket41({ patchOn: rangers, rankOn: (k, S) => chevron(k, S, { m: 'main' }) }), legs: woolTrousers({ tall: true }),
    head: k => k.at(-.04, 0, 0, () => { fieldFace(k, { who: 'd', stubble: .6, beard: 'moustache' }); helmetM1(k, { strap: 'back', web: 'main', dress: (q, H) => lozenge(q, H) }) }, [.2, 0, .2]),
    // the webbing is as pale as the washed jacket and has its colour: trim is the orange of the lozenge
    belt(k, S) { const m = 'main'; pistolBelt(k, S, { m }); holster(k, S, { at: -.22 }); firstAid(k, S, { m, at: -.1 }); pistolPouch(k, S, { m }); canteen(k, S, { m, at: .375 }) },
    chest(k, S) { const m = 'main'; packStraps(k, S, { m }); slingStrap(k, S, { m, d: 1.6 }); maskBag(k, S, { web: m }); hang(k, S, .34, 1.75, () => rocketBag(k, { m, rocket: 'rubber' }), { off: 1.6 }) },
    back: (k, S) => haversack(k, S, { m: 'main', blade: false }),
  }),
}

/** The Thompson M1A1, which people.js draws; here for who asked for it under this name. */
export const thompsonM1A1 = guns.thompson
/** The canvas pouch for five magazines of the Thompson, twenty rounds each: five narrow pockets side by side, each with its own pointed flap and a snap, along the belt. at: where its middle lies on the belt. */
export const fivePouch = (k, S, { m = 'trim', at = .17, n = 5, metal = 'metal' } = {}) => {
  const pt = (x, y, z, w, h, l, slot, b) => k.at(x, y, z + l / 2, () => k.box(w, h, l, { m: slot, b }))
  for (let i = 0; i < n; i++) hang(k, S, BELT + .24, around(S, BELT, at + (i - (n - 1) / 2) * .046), () => { sack(k, 4.5, 15.4, 3.6, { m, e: 5, top: .98, low: .94, n: 10 }); pt(0, -.1, .3, 4.5, 1, 3.4, m, .3); k.at(0, 0, 3.7, () => k.plate([[-2.3, -.5], [2.3, -.5], [2.3, 4.4], [0, 7.2], [-2.3, 4.4]], .5, { m, b: .15 }), [PI / 2, 0, 0]); k.at(0, -4.9, 4.2, () => k.lathe([[.85, 0], [.85, .25], [.5, .55], [0, .6]], { axis: 'z', n: 8, m: metal })) }, { off: 1.1 })
}
/** The incendiary grenade AN-M14, a plain can with a lever and a ring, that melts its way into a gun: its middle at y = 0. m: the can, band: the slot of the ring of paint around it, null for none. */
export const thermite = (k, { m = 'metal', band = null, top = 'metal' } = {}) => {
  k.lathe([[0, -7], [2.9, -7], [3.15, -6.7], [3.15, 6.3], [2.9, 6.7], [1.2, 6.8], [1.2, 8.6], [0, 8.8]], { n: 12, m }); if (band) k.lathe([[3.16, 1.6], [3.3, 1.7], [3.3, 3.5], [3.16, 3.6]], { n: 12, m: band })
  k.tube([[.2, 9.1, 0], [2.6, 8.8, 0], [3.7, 5.6, 0], [3.8, -.6, 0]], .5, { m: top, n: 4, step: 2 }); k.at(-1.7, 8, 1.1, () => k.lathe([[1.2, -.2], [1.6, 0], [1.2, .2]], { axis: 'z', n: 10, m: top }))
}
/** Stripes of rank on an upper arm: n chevrons with their points up, and arcs below them that join their ends. m: the stripes, dark: the cloth below them. */
export const stripes = (k, S, { n = 3, arcs = 0, m = 'main', dark = 'ink', y = -.86, v = -PI / 2, w = 4.1 } = {}) => {
  const B = sewn(k, S, y, v), V = o => [[-w, -1.5 + o], [0, 1.4 + o], [w, -1.5 + o]], A = o => [-1, -.72, -.38, 0, .38, .72, 1].map(x => [x * w, -1.5 + o - 1.9 * (1 - x * x)]), P = [...Array.from({ length: n }, (_, i) => V((n - 1 - i) * 1.35)), ...Array.from({ length: arcs }, (_, i) => A(-.2 - i * 1.3))]
  for (const p of P) B.stroke(p, 1.7, dark, .1); for (const p of P) B.stroke(p, .92, m, .2)
}
/** The trousers of the work suit with their very large pockets on the hips, bloused over tall laced boots, as Rangers wore them in Normandy. */
export const workTrousers = ({ m = 'panel', shoe = 'frame', stud = 'metal', fat = .05 } = {}) => { const T = trousers({ m, fat, to: 1.44, puff: .08, boots: { m: shoe, lace: 'ink' }, wear: jumpBoots({ m: shoe }) }); return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); softPocket(k, S, -.36, 1.5, { w: 21, h: 25, deep: 1.9, flap: .25, corner: .9, pleat: false, m, stud, studs: [[0, 1.8]], r: .95 }); return S } } }

// A technical sergeant of the 2nd Ranger Battalion, who leads a platoon with his lieutenant, inland of the cliffs of Pointe du Hoc, 6 June 1944: he keeps watch at the lane while another man goes to the guns in the orchard. Bare helmet with the orange lozenge and the white bar of a sergeant under it, light field jacket over the brown wool shirt with the blue diamond and his stripes, work trousers with very large pockets, tall laced boots. No pack: a web belt with five short magazines, a knife, bandage, bottle, a hand grenade and one of the incendiary grenades for the guns. The Thompson M1A1 held across his breast, its muzzle up to his left.
models['us-inf-ranger-thompson'] = {
  family: 'us-raiders', real: true,
  paint: { main: '#ab9f78', panel: '#77633f', trim: '#e67c16', frame: '#6e432c', metal: '#44464a', rubber: '#585c3f', glow: '#e67c16', accent: '#cf9a76', ink: '#15120f', glass: '#1f4796' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.72, .62, .98], rot: [-.52, .86, 0], right: [-.8, -.7, -.6], left: [.25, -1, -.1], palm: [-1, .1, 0], palm2: [-.6, -.7, 0] }, bones: { foot: [.7, 1.12, -.86], waist: 5.95, bow: .1, chest: .3 }, look: -.5,
    gun: thompsonM1A1, gunOptions: { strap: 'main', sag: [-.87, -.5] }, coat: fieldJacket41({ patchOn: rangers, rankOn: (k, S) => stripes(k, S, { arcs: 2 }) }), legs: workTrousers({ m: 'rubber' }),
    head(k) { fieldFace(k, { who: 'a', stubble: .8 }); helmetM1(k, { strap: 'chin', web: 'main', dress: (q, H) => lozenge(q, H, { bar: 'main' }) }) },
    belt(k, S) { const m = 'main'; pistolBelt(k, S, { m }); fivePouch(k, S, { m }); firstAid(k, S, { m, at: -.12 }); canteen(k, S, { m, at: .4 }); hang(k, S, BELT - .06, around(S, BELT, .315), () => k.at(0, -4.4, 3.6, () => mk2(k), [0, PI / 2, 0]), { off: 1.2 }); hang(k, S, BELT - .02, around(S, BELT, -.24), () => trenchKnife(k), { off: 1.4 }); hang(k, S, BELT - .1, around(S, BELT, -.36), () => k.at(0, -8, 3.8, () => thermite(k), [0, PI / 2, 0]), { off: 1.2 }) },
  }),
}

// ================================================================ the First Special Service Force
/** The badge of the First Special Service Force, patchOn of a jacket: a red arrowhead, its point up, with USA across and CANADA down the middle in white. */
export const arrowhead = (k, S, { red = 'glass', white = 'glow', y = -.31, v = -1.45 } = {}) => {
  const B = sewn(k, S, y, v), half = [[.5, 4.3], [1.25, 3], [1.75, 1.4], [1.9, 0], [2.2, -2.5], [1.95, -3.1], [1.05, -2.9], [.95, -3.3], [1.15, -4.5]]; B.area([[0, 4.75], ...half, ...half.map(([x, q]) => [-x, q]).reverse()], red, .12, { from: [0, -.6] })
  B.text('USA', 0, 2.3, .95, white, .24, { w: .62, gap: .22, thick: .2 })
  const C = [[.95, .78], [.7, 1], [.3, 1], [0, .7], [0, .3], [.3, 0], [.7, 0], [.95, .22]], D = [[0, 0], [0, 1], [.6, 1], [1, .7], [1, .3], [.6, 0], [0, 0]], put = (L, q) => B.stroke(L.map(([a, b]) => [(a - .5) * .62, q + (b - .5) * .8]), .17, white, .24)
  for (const [i, c] of [...'CANADA'].entries()) { const q = 1.05 - i * .98; if (c === 'C') put(C, q); else if (c === 'D') put(D, q); else B.text(c, 0, q, .8, white, .24, { w: .78, thick: .21 }) }
}
/** Streaks of pale paint brushed over a helmet by hand, from the brim up over the crown, each of another length: give it to helmetM1 as dress. m: the slot of the paint. */
export const brushed = (k, H, { m = 'main', list = [[-.95, .8, .3, 2.1, -.3], [-.5, .9, .24, 1.7, .25], [-.06, .82, .2, 2.3, -.12], [.42, .92, .3, 1.6, .3], [.9, .8, .22, 2.2, .1], [1.5, .86, .34, 1.9, -.25], [2.15, .8, .26, 2.2, .2], [2.8, .88, .34, 1.7, -.2], [3.5, .78, .24, 2.2, .22], [4.1, .86, .36, 1.8, -.1], [4.75, .8, .28, 2.1, .25]] } = {}) => {
  for (const [a, t0, t1, w, bend] of list) {
    const N = 7, at = (u, e) => { const t = lerp(t0, t1, u), v = a + bend * u * u, n = H.normal(v, t), r = Math.max(4, Math.hypot(H(v, t)[0], H(v, t)[2])), s = w * (.5 + .5 * Math.sin(Math.min(1, u * 1.25 + .2) * PI)) * (1 + .25 * Math.sin(u * 9 + a * 5)) * e / 2 / r, q = H(v + s, t); return [q.map((x, i) => x + n[i] * .14), H.normal(v + s, t)] }
    if (!k.held) k.piece = 71; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i < N; i++) for (const [e0, e1] of [[-1, 0], [0, 1]]) { const c = [at(i / N, e0), at(i / N, e1), at((i + 1) / N, e1), at((i + 1) / N, e0)]; k.quad(...c.map(x => x[0]), c.map(x => x[1])) } })
  }
}
/** A face rubbed all over with burnt cork: draw() draws it; the black lies thick on forehead, nose, cheekbones and chin, thin and smeared between them, and leaves the eyes, the lips and the ears. In the frame of the head. much: 0 to 1. */
export const corked = (k, draw, { much = 1, seed = 2 } = {}) => {
  const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, smear = (x, y) => .5 + .3 * Math.sin(x * .95 + y * .55 + seed) + .26 * Math.sin(y * 1.25 - x * .5 + seed * 2.3)
  const field = (...p) => { const [x, y, z] = p.map(q => q * 17.65), at = (a, b, w, h) => Math.exp(-(((Math.abs(x) - a) / w) ** 2 + ((y - b) / h) ** 2)), thick = Math.max(at(0, 17.2, 7, 2.2), at(0, 11.2, 1.5, 3.4), at(5.2, 9.4, 2.8, 2), at(0, 2.4, 3.4, 1.8), at(7, 5, 2, 3)), eye = ease(1.9, .9, Math.hypot((Math.abs(x) - 3.2) / 2, (y - 13.1) / .95)), lips = ease(1.6, .8, Math.hypot(x / 2.6, (y - 6.2) / .8)); return Math.min(.97, much * (.45 * smear(x, y) + .7 * thick)) * (1 - .8 * eye) * (1 - .75 * lips) * ease(-3, 1.5, z) }
  sprayed(k, draw, { m: 'accent', tones: [['metal', 1]], field, soft: 1, rim: 2.1 })
}
/**
 * The mountain trousers of 1942: olive cotton, very roomy in hip and thigh, narrow at the hem with an elastic under the boot, a slanting zipper at each hip, and on the outside of each thigh a large square pocket with a flap and one button, that hangs full. Here they fall over the tall laced boots of the parachute troops.
 * on(k, S, s): what is tied to the thigh S (s: 1 left, -1 right).
 */
export const mountainTrousers = ({ m = 'panel', shoe = 'frame', stud = 'frame', fat = .07, on } = {}) => {
  const T = trousers({ m, fat, to: 1.52, puff: .1, boots: { m: shoe, lace: 'ink' }, wear: jumpBoots({ m: shoe, y: 1.56 }) })
  return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s), pad = softPocket(k, S, -.52, 1.42, { w: 20, h: 25, deep: 4.4, flap: .27, corner: 1.2, pleat: false, m, stud, studs: [[-5.4, 2.4]], r: 1.0 }); on?.(k, S, s, pad); return S } }
}
/**
 * The fighting knife V-42 in its long scabbard, in centimetres from the upper edge of the leather, which is a loop around the trouser belt and lies under the jacket: one strip of brown leather half a metre long, behind a grip of brown leather rings with its pointed steel pommel, held by a narrow strap with a snap; the straight dark cross guard over the laced mouth; below it stitches and small rivets along both edges, four larger ones near the round end, which hold the steel plate on the back against the leg, and a hole for the thong.
 * bend: how far the upper end lies nearer to the body than the rest, from: where the strip comes out from under the jacket.
 */
export const v42 = (k, { m = 'frame', steel = 'metal', grip = 'glow', bend = 3.7, from = -10 } = {}) => {
  const slab = (P, z, h, slot, b = .2) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), h, { m: slot, b }), [PI / 2, 0, 0]), dot = (x, y, z, r) => k.at(x, y, z, () => k.lathe([[r, 0], [r * .8, r * .6], [0, r * .7]], { axis: 'z', n: 7, m: steel }))
  const Z = y => { const t = Math.max(0, Math.min(1, (y + 20) / 6.5)); return -bend * t * t * (3 - 2 * t) }, Y = Array.from({ length: 9 }, (_, i) => lerp(from, -18, i / 8))
  ribbon(k, Y.map(y => [[0, y, Z(y)], [0, (Z(y - .5) - Z(y + .5)) * -1, 1]]), 5.4, .7, { m, under: true })
  slab([[-2.7, -17.8], [2.7, -17.8], [2.6, -26], [2.9, -30], [2.9, -44], [2.5, -48], [1.5, -50.2], [0, -50.7], [-1.5, -50.2], [-2.5, -48], [-2.9, -44], [-2.9, -30], [-2.6, -26]], 0, .7, m); slab([[-2.9, -30.2], [-1.4, -29.9], [1.4, -29.9], [2.9, -30.2], [2.9, -44], [2.5, -48], [1.5, -50.1], [0, -50.6], [-1.5, -50.1], [-2.5, -48], [-2.9, -44]], .7, 1.2, m, .3)
  // the knife: grip with its rings, pommel, guard; the strap that holds it
  k.at(0, 0, 2.1, () => {
    toned(k, { [grip]: [m, .3] }, () => k.lathe([[.95, -28.4], [1.3, -26.6], [1.5, -23.8], [1.35, -20.6], [1.1, -18.9]], { n: 10, m: grip })); k.lathe([[1.15, -19], [1.55, -18.7], [1.6, -18], [.75, -17.3], [0, -16.1]], { n: 10, m: steel })
    k.one(() => { for (let i = 0; i < 6; i++) { const y = -27.4 + i * 1.5, r = [1.18, 1.38, 1.5, 1.52, 1.47, 1.36][i]; k.lathe([[r, y - .09], [r + .06, y], [r, y + .09]], { n: 10, m: 'ink' }) } })
  })
  k.at(0, -29, 2, () => k.box(7.0, .75, 1.7, { m: steel, b: .25 })); k.at(0, -20.6, 3.5, () => k.box(4.4, 1.6, .5, { m, b: .15 })); for (const e of [1, -1]) k.at(e * 2.1, -20.6, 2.1, () => k.box(.5, 1.6, 3, { m, b: .1 })); dot(1.2, -20.6, 3.8, .6)
  // the lace of the mouth, the stitches, the rivets, the hole
  k.one(() => { for (let i = -2; i < 3; i++) k.at(i * 1.05, -31.2, 1.95, () => k.box(.22, 1.5, .1, { m: 'ink', b: 0 }), [0, 0, .35]); for (const e of [1, -1]) for (let i = 0; i < 9; i++) k.at(e * 2.35, -32.8 - i * 1.25, 1.93, () => k.box(.14, .7, .08, { m: 'ink', b: 0 })) })
  k.one(() => { for (const e of [1, -1]) { for (let i = 0; i < 3; i++) dot(e * 2.35, -32.2 - i * 4.8, 1.9, .42); for (const y of [-43.6, -47.4]) dot(e * 1.6, y, 1.9, .62) } }); for (const e of [1, -1]) k.tube([[0, -49.2, 2.0], [e * 1.3, -49.7, 1.9], [e * 3.0, -50, -.4], [e * 4.6, -49.6, -4.6]], .28, { m: 'ink', n: 4, step: 1 })
}
/** The folding shovel of 1943 in its canvas carrier, hung from the belt: the cover like a shield, wide above and narrow below, with a snap, the wooden handle with its round end hangs out of it. In centimetres from the hook. */
export const shovel43 = (k, { m = 'trim', wood = 'frame', steel = 'metal' } = {}) => {
  const slab = (P, z, h, slot, b = .3) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), h, { m: slot, b }), [PI / 2, 0, 0])
  k.at(0, 1.4, .8, () => k.lathe([[0, -2.8], [.4, -2.8], [.4, 2.8], [0, 2.8]], { axis: 'x', n: 5, m: steel })); for (const x of [-2.4, 2.4]) k.at(x, .4, .8, () => k.box(.7, 2.6, .8, { m: steel, b: 0 }))
  k.at(0, -46, 2.2, () => k.lathe([[0, -.4], [1.7, 0], [2.1, 1.6], [1.5, 3.4], [1.35, 8], [1.5, 30]], { n: 10, m: wood }))
  slab([[-6.2, -.6], [6.2, -.6], [8, -3], [8.2, -12], [6.8, -18.6], [3.2, -24.4], [-3.2, -24.4], [-6.8, -18.6], [-8.2, -12], [-8, -3]], .2, 3.9, m, .8); slab([[-5.8, -.4], [5.8, -.4], [5.6, -6], [2.4, -9.6], [-2.4, -9.6], [-5.6, -6]], 4.1, .7, m, .2); k.at(0, -7.4, 4.8, () => k.lathe([[1, 0], [.9, .4], [0, .6]], { axis: 'z', n: 8, m: steel }))
}

// A private of the First Special Service Force, Americans and Canadians in one unit, on an evening patrol from the Anzio beachhead, April 1944. He goes stooped through the high grass, the rifle level at his hip: burnt cork on his face, pale streaks of paint brushed over the helmet, the light field jacket with the red arrowhead on the left sleeve, mountain trousers with one large full pocket on each thigh, tall laced boots. A belt with clips on web suspenders, two hand grenades high on them, the slim V-42 in its long scabbard tied to the right leg, the folding shovel at the left hip, no pack.
const STOOP = { bow: .34, chest: .42 }, ENDS = beltEnds(STOOP)
models['us-inf-first-special-service-force'] = {
  family: 'us-raiders', real: true,
  paint: { main: '#a59c70', panel: '#7c7343', trim: '#b3a26e', frame: '#64402a', metal: '#3c3e3c', rubber: '#4e5439', glow: '#f4efe2', accent: '#cf9a76', ink: '#15120f', glass: '#b0222a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.94, .43, .75], rot: [-.02, .28, .09], right: [-.43, -.2, -.88], left: [.84, -.54, -.02] }, bones: { foot: [.74, 1.55, -1.2], hip: [.54, 4.82], waist: 5.72, ...STOOP }, look: -.3,
    gun: { ...guns.garand, grip: { ...guns.garand.grip, bar: [-.38, .83, .41], back: [-.91, -.42, .01], fixed: true }, grip2: { ...guns.garand.grip2, bar: [.3, -.06, .95], back: [-.31, -.95, .04], fixed: true } },
    coat: fieldJacket41({ patchOn: arrowhead, shirt: 'panel' }),
    legs: mountainTrousers({ on(k, S, s, pad) { if (s < 0) { const P = Object.assign((a, v, h = 0) => S(a, v, h), S); hang(k, P, 0, 1.15, () => k.at(0, -25.6, 0, () => k.at(0, 36, 0, () => v42(k)), [-.04, 0, 0]), { off: 4.3 }); strap(k, P, [[-2.16, 1.15 - PI], [-2.16, 1.15], [-2.16, 1.15 + PI]], .8, { m: 'ink', h: .4, d: .3, seg: 8 }) } } }),
    head(k) { corked(k, () => fieldFace(k, { who: 'b', stubble: .5, look: -.2 })); helmetM1(k, { strap: 'chin', dress: brushed }) },
    belt(k, S) { ENDS.note(k, S); cartridgeBelt(k, S); firstAid(k, S, { at: -.14, off: 3.4 }); canteen(k, S, { at: .43, off: 3 }); hang(k, S, BELT - .3, around(S, BELT, .27), () => shovel43(k), { off: 3.2 }) },
    chest(k, S) { suspenders(k, S, { to: ENDS.to(k) }); k.mirror(() => lay(k, S, 1.34, .6, () => k.at(0, 0, 2.3, () => mk2(k), [0, PI / 2, 0]), { off: .8 })) },
  }),
}
