// British Commandos: raiders in a green beret, and their silenced Sten and PIAT. Their dress is in uk-dress.js.
import { surf, ribbon, soldier, face, guns, hand, hang, around, trousers, wraps, BELT } from './people.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t

// What others take from here: the same things as in uk-dress.js, with buckles and badge in the slots that crews without a brass slot have
export const greenBeret = (k, o) => D.beret(k, { badge: 'trim', ...o })
export const { denison, bergen, dagger, ropeSling: toggleSling } = D
export const webBelt = (k, S, { d = .9, ...o } = {}) => D.belt37(k, S, { metal: 'metal', d, ...o })
/** The lighter trousers of the weapon crews: a crew of three has 40,000 triangles in all. For a single man take serge from uk-dress.js. */
export const serge = ({ m = 'main', anklet = 'trim', boot = 'metal', more } = {}) => { const T = trousers({ m, fat: .03, to: 1.5, map: true, wear: wraps.anklets({ m: anklet }), boots: { m: boot } }); return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); more?.(k, s, S); return S } } }

// ---------------------------------------------------------------- what they carry
/** The silenced Sten Mk II(S): a stock bent from one steel rod into a long loop, the magazine out to the left, a laced sleeve of canvas over the barrel, and in front of it the silencer, a plain fat cylinder without a sight. */
export const stenSilenced = { ...guns.sten, len: 91, butt: [0, -9.6, -31.5], grip2: { at: [0, -.2, 37], thick: 2.8 }, muzzle: 59, draw(k, { canvas = 'trim', strap: st = null } = {}) {
  const tube = (P, m, n = 12) => k.lathe(P, { axis: 'z', n, m })
  tube([[0, -8], [2.2, -8], [2.45, -7.4], [2.45, 24], [2.2, 24.4], [2.2, 25], [2.75, 25.4], [2.75, 29], [2.3, 29.4]], 'metal', 12); k.at(0, -3.2, 2, () => k.box(2.9, 3.4, 14, { m: 'metal', b: 0 }), [.05, 0, 0]); k.at(0, 3, -6.6, () => k.box(2, 1.8, 1, { m: 'metal', b: 0 }))
  k.at(6.4, 0, 20.4, () => { k.at(-2.4, 0, 0, () => k.box(4.8, 3.8, 6.6, { m: 'metal', b: 0 })); k.at(9.4, 0, 0, () => k.box(19, 2.5, 3.8, { m: 'metal', b: 0 })) }, [0, .02, -.02]); k.at(-2.46, .9, 6, () => k.box(.2, 1, 14, { m: 'ink', b: 0 })); k.at(-3.4, .9, 9, () => k.box(2.2, 1.1, 1.3, { m: 'metal', b: 0 })); k.at(-2.4, .6, 20.4, () => k.box(.4, 1.8, 4.4, { m: 'ink', b: 0 }))
  k.tube([[0, -4.6, -3], [0, -8, -1.8], [0, -8.4, 1.6], [0, -7.6, 3.6], [0, -4.6, 4.4]], .42, { m: 'metal', n: 5, step: 2 }); k.tube([[0, -4.6, .4], [0, -7, .9]], .35, { m: 'metal', n: 5 })
  k.tube([[0, -1.4, -7], [0, -3.4, -13], [0, -4.4, -22], [0, -5.2, -30.4], [0, -6.6, -31.6], [0, -13, -30], [0, -13.6, -28.4], [0, -10.4, -19], [0, -7, -9], [0, -4.6, -4]], .8, { m: 'metal', n: 5, step: 2 })
  // the sleeve and its lace, and the silencer
  tube([[2.4, 29.2], [2.95, 29.8], [3.05, 38], [2.95, 46.4], [2.4, 47]], canvas, 12); k.one(() => { for (let i = 0; i < 4; i++) for (const s of [1, -1]) k.at(-1.5, 2.55, 31.6 + i * 3.6, () => k.box(2.8, .5, .7, { m: 'metal', b: 0 }), [0, s * .7, .52]) })
  tube([[2.2, 46.6], [2.4, 46.8], [2.4, 58.4], [2.1, 59], [1.1, 59], [1.0, 57], [0, 57]], 'metal', 12); tube([[2.42, 48.6], [2.6, 48.8], [2.6, 50], [2.42, 50.2]], 'metal', 12)
  if (st) { const L = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [2.6 - t * .4, mix(-6, -2.4, t) - Math.sin(t * PI) * 10, mix(-24, 31, t)] }); k.tube(L, .9, { m: st, n: 4, step: 1 }) }
} }

/** The PIAT as it really looks: the T of its butt in a thick canvas pad, a cloth wrapped around the tube, two sights that fold, a grip with a wooden cheek behind a wide bow, one leg with a square foot, and the long open trough with the bomb in it. leg: the way the leg swings [back, aside]. bomb: false leaves the trough empty. m: its paint, web: canvas. */
export const piat = { len: 99, butt: [0, -1, -35], grip: { at: [0, -8.4, -4.6], bar: [0, .98, .18], thick: 1.8 }, grip2: { at: [0, -3.4, 18], thick: 3.4 }, muzzle: 64, shoulder: 8, r: 4.2, trigger: false, draw(k, { m = 'panel', web = 'trim', wood = 'frame', shell = 'panel', band = 'trim', leg = [0, 0], bomb = true, sights = 'up', strap: st = 'trim' } = {}) {
  const turn = (P, slot = m, n = 14) => k.lathe(P, { axis: 'z', n, m: slot }), arc = (r, z0, z1, a0, a1, slot, t = false, qs = 10) => surf(k, (p, q) => { const a = mix(a0, a1, q); return [Math.cos(a) * r, -Math.sin(a) * r, mix(z0, z1, p)] }, { m: slot, ps: 1, qs, turn: t })
  // the pad: a cushion that hangs over the steel T
  k.at(0, -1.2, -35, () => k.loft([[-11.4, 2.4, 2.2], [-10, 3.2, 3], [-3, 3.4, 3], [2, 3.6, 3.4], [9, 3.4, 3.2], [11.2, 2.4, 2.3]].map(([y, a, b]) => ({ y, p: [[-a, -b * .7], [-a * .5, -b], [a * .5, -b], [a, -b * .7], [a, b * .7], [a * .5, b], [-a * .5, b], [-a, b * .7]] })), { m: web, soft: true }))
  turn([[0, -33], [4.3, -33], [4.3, -29.6], [3.5, -29], [3.5, 21]]); turn([[3.6, -28.6], [4.1, -28], [4.0, -23], [4.15, -18], [3.6, -17.4]], web)
  // the clamp of the leg, and the trough: a half pipe with thick upper edges, a closed collar at its root and a ring at its end
  turn([[3.5, 20], [4.9, 20.4], [4.9, 24.4], [4.4, 25], [4.4, 31], [3.4, 31]]); turn([[3.6, 31], [0, 31]].reverse(), 'ink', 12)
  arc(5.1, 29, 62, -.12, PI + .12, m); arc(4.6, 30, 62, -.12, PI + .12, 'metal', true); k.mirror(() => k.at(4.85, .6, 45.6, () => k.box(1.1, 1.2, 33, { m, b: 0 }))); turn([[4.6, 58.6], [5.5, 58.9], [5.5, 64], [4.7, 64], [4.6, 58.8]])
  // the trigger group: a flat box, the grip with its wood, the wide bow and a trigger for two fingers
  k.at(0, -4.6, 3.4, () => k.box(2.6, 3.2, 17, { m, b: .3 })); k.at(0, -10.4, -5, () => k.box(2.6, 9.6, 3.6, { m: wood, b: .5 }), [.12, 0, 0]); k.tube([[0, -5.6, 12.4], [0, -10.4, 12.6], [0, -14.2, 8.4], [0, -15.4, 1], [0, -15.2, -5.4]], .7, { m, n: 5, step: 2 }); k.tube([[0, -5.6, 3], [0, -9, 4], [0, -12.8, 3]], .7, { m: 'metal', n: 5, step: 2 })
  // the sights, on the left
  if (sights === 'up') { k.at(2.2, 5.2, 12.6, () => k.box(.9, 6.4, 8, { m, b: .2 })); k.at(2.2, 4.8, -13.6, () => { k.box(1.2, 5, 8.6, { m, b: .2 }); k.at(0, 4.4, -2.6, () => k.box(.8, 5.4, 1.2, { m, b: 0 })) }) }
  else for (const [z, l, w] of [[10.4, 7.6, 3.4], [-12.4, 9.6, 4.2]]) { k.at(2.9, 2.9, z, () => k.box(1.4, 1.4, 2.6, { m, b: .2 }), [0, 0, -.8]); k.at(3.75, 1.6, z - l * .3, () => k.box(.7, w, l, { m, b: .15 }), [0, 0, -.3]) }
  // the leg
  k.at(0, -4.4, 22.4, () => { k.lathe([[1.3, -25], [1.3, -20], [1.0, -19], [1.0, 0]], { n: 7, m }); k.at(0, -26, 0, () => k.box(9.6, 1.6, 9, { m, b: .3 })) }, [leg[0], 0, leg[1]]); k.at(0, 5.8, 22.4, () => k.box(3.6, 1.6, 1.2, { m: 'metal', b: 0 }))
  if (bomb) { turn([[0, 32], [1.5, 32], [1.5, 44], [4.0, 51], [4.35, 56], [4.35, 62.6]], shell, 12); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 36, () => k.box(.5, 8.2, 7, { m: shell, b: 0 }), [0, 0, i * PI / 4]) }); turn([[4.4, 62.4], [4.4, 65], [4.0, 66.4]], band, 12); turn([[4.0, 66.2], [2.6, 69], [1.1, 71], [1.0, 78], [0, 78.4]], shell, 10) }
  if (st) { const L = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [[-3.2 - Math.sin(t * PI) * 1.6, -2.6 - Math.sin(t * PI) * 9, mix(-28, 19, t)], [-.8, -.6, 0]] }); ribbon(k, L, 3.4, .5, { m: st }) }
} }
/** The bombs for it: three tubes of brown cardboard with tin lids, two of them below and one on top, held by two steel bands and a strap with a handle. In centimetres, upright, around the middle of the upper end; 45 long. m: cardboard, tin: lids and bands, web: the strap. */
export const bombTubes = (k, { m = 'frame', tin = 'metal', web = 'trim' } = {}) => {
  const P = [[-5.3, 5.2], [5.3, 5.2], [0, 14.4]]
  for (const [x, z] of P) k.at(x, 0, z, () => { k.lathe([[5.2, -43], [5.2, -2]], { n: 12, m }); for (const [y0, y1] of [[-2.4, 0], [-45, -42.6]]) k.lathe([[0, y0], [5.5, y0], [5.5, y1 - .4], [5.0, y1], [0, y1]], { n: 12, m: tin }) })
  const hull = r => { const o = []; for (const [i, a0] of [[0, PI], [2, -PI / 3], [1, PI / 3]]) for (let j = 0; j < 4; j++) { const a = a0 + j / 3 * PI * 2 / 3; o.push([P[i][0] + Math.sin(a) * r, P[i][1] + Math.cos(a) * r]) } return o }
  for (const y of [-11, -34]) k.loft([{ y: y - 1, p: hull(5.6) }, { y: y + 1, p: hull(5.6) }], { m: tin, soft: true }); k.at(0, -22, 19.9, () => k.box(3, 47, .8, { m: web, b: 0 })); k.tube([[0, 1, 19.6], [0, 3.6, 15], [0, 3.6, 8], [0, 1, 1]], 1.2, { m: web, n: 4, step: 2 })
}

// ---------------------------------------------------------------- the men
// A commando of the landing in Normandy, June 1944, who steals forward with the silenced Sten: a plain cylinder in front of a laced canvas sleeve, the magazine out to the left. A low green beret pulled down over the right ear, badge over the left eye; the painted Denison smock down to the thighs with a veil of net at the neck, the toggle rope around his waist with its wooden toggle in front, the dagger on his right thigh, the tall Bergen rucksack on its steel frame.
models['uk-inf-commando-sten'] = {
  family: 'uk-commandos', real: true,
  paint: { main: '#a08a58', panel: '#5a6040', trim: '#99946b', frame: '#69593c', metal: '#38393b', rubber: '#31473a', glow: '#ffffff', accent: '#cf9b77', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.05, .45, 1.17], rot: [-.14, .18, .02], right: [-.46, -.49, -.74], left: [.74, -.66, .06], palm: [-.82, -.56, .11], palm2: [-.18, -.97, .15] }, bones: { waist: 5.86, hip: [.54, 4.98], foot: [.8, 1.05, -.95], bow: .2 }, look: -.3,
    gun: { ...stenSilenced, grip: { ...stenSilenced.grip, bar: [-.45, .76, .47], fixed: true }, grip2: { ...stenSilenced.grip2, bar: [.53, .03, .85], fixed: true } }, coat: D.denison({ back: false, tail: 'front', pocket: .046 }), legs: D.serge({ m: 'frame', stud: 'metal', more(k, s, S) { if (s < 0) hang(k, S, -1.3, 1.4, () => D.dagger(k), { off: .4 }) } }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'b', beard: .55, tired: .75, look: -.3 }); D.beret(k) }, [-.14, 0, .03]),
    belt(k, S) { D.belt37(k, S, { d: .9 }); D.ropeWaist(k, S, { m: 'main', wood: 'frame' }) },
    chest(k, S) { D.veil(k, S, { m2: 'frame' }); D.straps37(k, S, { x: .6, pack: false, d: 1.75 }); D.bergenStraps(k, S, { d: 2.4 }); k.mirror(() => hang(k, S, .74, .66, () => D.pouch37(k), { off: 1.25 })) },
    back: (k, S) => hang(k, S, 2.05, PI, () => D.bergen(k), { off: 1 }),
    more: D.stance({ left: [.56, .98, .08], right: [.7, -.9, .5], lean: .04 }),
  }),
}

// A commando of the same brigade in plain battledress on the march inland: the PIAT lies on his right shoulder, the empty trough in front with his hand under it, the padded T of the butt behind him, its one leg hanging down. The green beret, the title of the commandos and the sign of Combined Operations on his sleeves, the toggle rope double across his breast; the three joined tubes with bombs on his back, the dagger on his right thigh.
models['uk-inf-commando-piat'] = {
  family: 'uk-commandos', real: true,
  paint: { main: '#6d5f42', panel: '#34483a', trim: '#a39a74', frame: '#7d623c', metal: '#3e3e39', rubber: '#a12c22', glow: '#ffffff', accent: '#d9a783', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.98, 2.36, .12], rot: [.05, .05, .12], right: [-.62, -.78, .01], free: true }, bones: { hip: [.54, 5.26], waist: 6.16, foot: [.62, 1.15, -.95], bow: .08, chest: .06 }, look: .22,
    left: { at: [1.46, -1.08, .48], rot: [PI / 2 - .51, -.18, .06] },
    gun: { ...piat, shoulder: 17, trigger: false, grip: { at: [2.3, -5.7, 48], bar: [-.12, -.14, .98], thick: 2, back: [.69, -.72, -.01], fixed: true } }, hand: (k, q) => hand(k, q.bar === 2 ? { ...q, way: 'open' } : q), gunOptions: { m: 'metal', leg: [-.2, .1], bomb: false, sights: 'down' }, coat: D.blouse({ badges: (k, S, s) => D.commandoSigns(k, S, s) }),
    legs: D.serge({ more(k, s, S) { if (s < 0) hang(k, S, -.95, 1.4, () => D.dagger(k), { off: .4 }) } }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'a', hair: 'frame', beard: .85, tired: .8 }); D.beret(k, { m: 'panel' }) }, [.02, 0, -.09]),
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, -.28), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }) },
    chest(k, S) { D.straps37(k, S); k.mirror(() => hang(k, S, .74, .58, () => D.pouch37(k), { off: .3 })); D.ropeSling(k, S, { m: 'frame', wood: 'frame' }) },
    back: (k, S) => hang(k, S, 2.06, PI, () => bombTubes(k), { off: 1.2 }),
    more: D.stance({ left: [.56, 1.2, .08], right: [.62, -.95, .42], tilt: .03, lean: .06 }),
  }),
}
