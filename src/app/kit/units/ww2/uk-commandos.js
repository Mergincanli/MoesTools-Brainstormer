// British Commandos: raiders in a green beret, and their silenced Sten and PIAT. Their dress is in uk-dress.js.
import { unit, cross, sub, dot } from '../../forms.js'
import { beardAt, partOf } from './body.js'
import { surf, ribbon, soldier, face, hand, hang, around, trousers, wraps, strap, cloth, sack, button, pen, cm, BELT, guns, STAND } from './people.js'
import { jerkin, cork, turned, slab, stock, tommyGrip, shirtKD, shortsKD, rolledSocks, tommy, smle } from './uk-rifle-section.js'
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

/**
 * The Bren Mk I, 115.6 cm, drawn after photographs of it on its sling: the butt with a steel buffer housing along its upper edge, the long flat receiver with the folding cocking handle on the right, the curved magazine for thirty rounds on top, the round drum of the rear sight on the left, the nut of the barrel, a wooden carrying handle on an arm of the barrel, the gas tube below it and the cone at the muzzle.
 * legs: 'shut' (the two legs of the stand lie back along the gas tube) or 'open'. handle: 'down' (it hangs to the left of the gas tube) or 'up'. mag: false takes it off. m: steel, wood: butt, grips.
 */
export const bren = { len: 115.6, butt: [0, -5.4, -38.6], grip: { at: [0, -9.4, -7.6], bar: [0, .92, .4], thick: 1.9 }, grip2: { at: [0, -3.6, 40], thick: 3 }, muzzle: 77, draw(k, { m = 'metal', wood = 'frame', legs = 'shut', handle = 'down', mag = true } = {}) {
  const pipe = (P, y = 0, n = 12, x = 0) => k.at(x, y, 0, () => k.lathe(P, { axis: 'z', n, m })), box = (x, y, z, w, h, d, s = m, b = .2, rot) => k.at(x, y, z, () => k.box(w, h, d, { m: s, b }), rot)
  // the butt, its plate, the steel along its upper edge, the folded grip below it
  stock(k, [[-38, 1.1, -11.9, 2.0], [-37, 1.2, -11.9, 2.25], [-30, 1.0, -10.2, 2.25], [-23, .8, -8, 2.1], [-17, .6, -6.6, 2.0], [-12, .4, -6, 1.8]], wood); stock(k, [[-38.7, 1.0, -11.8, 1.9], [-37.8, 1.2, -12, 2.15]], m); slab(k, [[-28.5, .6], [-27.6, 1.8], [-12, 2.1], [-12, -.4], [-27.8, .2]], 0, 3.1); box(0, -11.4, -31.6, 1.8, 1.4, 6.4); box(0, -12.5, -34, 2.4, 1.2, 1.6)
  // the receiver, the housing of the trigger, a rail along the right side with the cocking handle in it
  slab(k, [[-16.5, 1.9], [12, 2.3], [13.4, 2.9], [25, 2.9], [28.4, 2.2], [28.4, -3.4], [15, -4.7], [-9, -5.2], [-16.5, -4.4]], 0, 4.3); slab(k, [[-13.6, -4.8], [10, -4.8], [8.4, -6.5], [-3, -6.9], [-12, -6.5]], 0, 3.1)
  for (const s of [1, -1]) box(s * 2.25, -1.5, 5, .5, 1.1, 38, m, 0); k.at(-2.4, -1.5, 4.4, () => k.lathe([[0, 0], [.75, 0], [.75, -2], [1.15, -2.2], [1.15, -5.2], [0, -5.5]].reverse(), { axis: 'x', n: 8, m })); box(-2.3, .8, 21, .5, 2.6, 7, m, .1)
  // grip, guard, trigger
  k.at(0, -10.4, -8, () => k.box(2.9, 10.6, 4.1, { m: wood, b: .8 }), [.41, 0, 0]); k.tube([[0, -6.4, 4.2], [0, -9.2, 3.8], [0, -10.2, 1.6], [0, -9.8, -1.6], [0, -7.6, -3.6]], .42, { m, n: 5, step: 1 }); k.tube([[0, -6.4, 1], [0, -8, .9], [0, -9.1, 1.5]], .4, { m, n: 5, step: 2 })
  // the rear sight: its drum on the left, the arm with the small hole on top of it
  k.at(2.1, 2.2, -5, () => { k.lathe([[0, 0], [2.3, 0], [2.3, 1.6], [1.9, 2], [0, 2]], { axis: 'x', n: 12, m }) }); k.at(3.1, 2.4, -4.6, () => { k.at(0, 2.4, 0, () => k.box(.9, 5.8, 1.5, { m, b: .15 })); k.at(0, 6.2, 0, () => k.lathe([[.6, -.45], [1.3, -.45], [1.3, .45], [.6, .45]], { axis: 'z', n: 9, m })) }, [-.25, 0, 0])
  // the magazine and its mouth
  slab(k, [[12.8, 2.6], [25, 2.6], [24, 4.9], [13.4, 4.9]], 0, 4.7); if (mag) { slab(k, [[14.4, 4.4], [22, 4.4], [22.7, 10], [24.4, 16.2], [27.3, 22.4], [30.8, 27.8], [24.6, 31.4], [20.6, 25], [17.3, 18], [15.2, 11]], 0, 2.7); slab(k, [[16, 5], [20.4, 5], [21.1, 10.4], [22.8, 16.9], [25.5, 23.2], [28.2, 27.8], [25.4, 29.3], [22.2, 24.2], [18.9, 17.4], [16.8, 10.6]], 0, 3.3, m, .3); k.at(0, 28.4, 27.4, () => k.box(3.4, 1, 7.6, { m, b: .2 }), [-.53, 0, 0]) } else slab(k, [[13.6, 4.8], [23.8, 4.8], [23.4, 5.6], [13.9, 5.6]], 0, 4.1)
  // the nut, the barrel, the cone at its end and the black hole in it, the foresight on its ring
  pipe([[0, 27.6], [2.5, 27.8], [2.5, 31.4], [2.0, 31.8], [1.85, 40], [1.45, 52], [1.35, 62], [1.3, 68.8], [1.6, 69.4], [2.35, 76.8], [2.35, 77], [1.7, 77]], 0, 12); k.at(0, 0, 0, () => k.lathe([[1.72, 77], [1.3, 73.5], [0, 73.5]], { axis: 'z', n: 12, m: 'ink' })); pipe([[1.35, 63], [1.9, 63.2], [1.9, 65.8], [1.35, 66]]); k.at(.9, 1.4, 64.5, () => { k.at(0, .9, 0, () => k.box(.9, 2.4, 1.6, { m, b: .1 })); k.at(0, 3, 0, () => k.lathe([[.75, -.6], [1.15, -.6], [1.15, .6], [.75, .6]], { axis: 'z', n: 8, m })) }, [0, 0, -.4]); box(-2.4, 1.6, 29.4, 3.4, 1.4, 1.5, m, .2, [0, 0, .4])
  // the gas tube and its block
  pipe([[0, 22], [1.1, 22], [1.1, 55], [1.55, 55.2], [1.55, 59.6], [1.1, 60], [0, 60]], -3.7, 10); slab(k, [[52.6, 1.5], [57.6, 1.5], [58.4, -2], [58.4, -5.4], [52, -5.4], [52, -2]], 0, 2.6)
  // the carrying handle on its arm
  pipe([[1.8, 34], [2.3, 34.2], [2.3, 37], [1.8, 37.2]]); k.at(0, 0, 35.6, () => { k.tube([[1.6, 0, 0], [3.4, .2, -.3], [4.2, -2, -1]], .6, { m, n: 6, step: 1 }); k.at(4.2, -1.6, -1, () => k.lathe([[0, -12.6], [1.5, -12.4], [1.75, -9], [1.6, -3], [1.25, -.4], [0, 0]], { n: 9, m: wood })) }, [0, 0, handle === 'down' ? 0 : 2.5])
  // the stand
  k.mirror(() => { const T = legs === 'shut' ? [1.9, -6.4, 31] : [17, -27.5, 61], A = [1.2, -4.8, 56.4], at = t => A.map((v, i) => v + (T[i] - v) * t); k.tube([at(0), at(.55)], 1.1, { m, n: 7, step: 1 }); k.tube([at(.5), at(1)], .75, { m, n: 6, step: 1 }); if (legs === 'shut') slab(k, [[33.5, -4.9], [33, -8], [29.6, -8.2], [28.8, -5.6], [30, -4.4]], 2.7, .6, m, .1); else k.at(...T, () => k.box(3.4, .8, 5, { m, b: .2 })) }); k.at(0, -5.2, 56.4, () => k.lathe([[0, -2.4], [1.3, -2.2], [1.3, 2.2], [0, 2.4]], { axis: 'x', n: 8, m }))
} }

// ---------------------------------------------------------------- what they wear on the head and around the neck
/** How far the skin of the head h (k.skin.H of people.js) reaches from o along d, in centimetres. */
const reach = (h, o, d) => { let far = 0; for (const [a, b, c] of h.F) { const p = h.V[a], u = sub(h.V[b], p), v = sub(h.V[c], p), q = cross(d, v), g = dot(u, q); if (Math.abs(g) < 1e-9) continue; const s = sub(o, p), e = dot(s, q) / g, r = cross(s, u), f = dot(d, r) / g; if (e > -1e-5 && f > -1e-5 && e + f < 1 + 1e-5) far = Math.max(far, dot(v, r) / g) } return far }
/** The head as a knitted cap sees it, drawn tight over brow and ears: how far its skin is from C at the angle a around it and the height f, both in radians. */
export const knitted = (H, C) => {
  const A = 40, F = 16, f0 = -1.3, df = (PI / 2 - f0) / F, G = Array.from({ length: F + 1 }, (_, i) => Array.from({ length: A }, (_, j) => { const a = j / A * 2 * PI, f = f0 + Math.min(i, F - .1) * df; return reach(H, C, [Math.sin(a) * Math.cos(f), Math.sin(f), Math.cos(a) * Math.cos(f)]) })), near = (i, j) => G[Math.max(0, Math.min(F, i))][(j + A) % A]
  const B = G.map((r, i) => r.map((v, j) => Math.max(v, near(i, j - 1) - .12, near(i, j + 1) - .12, near(i - 1, j) - .3, near(i + 1, j) - .3))), at = (i, j) => B[Math.max(0, Math.min(F, i))][((j % A) + A) % A]
  return (a, f) => { const x = a / 2 / PI * A, y = Math.max(0, Math.min(F, (f - f0) / df)), j = Math.floor(x), i = Math.floor(y), u = x - j, v = y - i, l = n => at(n, j) * (1 - u) + at(n, j + 1) * u; return l(i) * (1 - v) + l(i + 1) * v }
}
/** Soft ribs of knitting on a surface at(p, q, d): from p0 to p1 at each q of Q, w wide. They are only a darker shade of the wool, no line of the pen. */
export const ribs = (k, at, Q, p0, p1, { m = 'main', w = .006, n = 6, d = .06, dark = .3, id = 78 } = {}) => {
  const e = 1e-3, N = (p, q) => { const a = unit(cross(sub(at(Math.min(1, p + e), q, 0), at(Math.max(0, p - e), q, 0)), sub(at(p, q + e, 0), at(p, q - e, 0)))), b = at(p, q, 0); return dot(a, sub(b, [0, 9, -1])) < 0 ? a.map(v => -v) : a }
  k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const q of Q) for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(j => p0 + (p1 - p0) * j / n), W = t => w * (1 - .7 * ((t - p0) / (p1 - p0)) ** 3), c = [[a, q - W(a)], [a, q + W(a)], [b, q + W(b)], [b, q - W(b)]], g = c.map(x => N(...x)), P = c.map(x => at(...x, d)), t = cross(sub(P[1], P[0]), sub(P[3], P[0])), s = dot(t, g[0]) < 0; const o = s ? [0, 3, 2, 1] : [0, 1, 2, 3]; k.quad(...o.map(j => P[j]), o.map(j => [g[j][0], g[j][1] - dark, g[j][2] - dark * .3]), o.map(j => g[j])) } })
}
/**
 * The knitted hood of wool (the balaclava) over the face drawn before it with face(k, { hair: 'frame' }): close on the skull, over ears and cheeks, an opening for brow to chin with a turned edge, and a long neck pushed together in thick folds. m: its slot. top: where the opening begins on the brow.
 */
export const hood = (k, { m = 'panel', top = 17.4, neck = true, id = 78 } = {}) => {
  const H = k.skin?.H; if (!H) return
  const C = [0, 12.5, -.6], low = a => { const v = Math.min(.94, Math.abs(a)), t = Math.max(0, (v - .58) / .36), b = Math.max(0, Math.abs(a) - 1) / 2.14; return Math.asin(Math.min(.9, (top - C[1]) / 10.6)) - v * v * .5 - 1.0 * t ** 1.5 * (1.5 - .5 * t) + .2 * b }
  const skin = knitted(H, C)
  const at = (p, q, d = 0) => { const a = (q * 2 - 1) * PI, l = low(a), f = l + (PI / 2 - l) * p, r = skin(a, f) + .8 + d; return [C[0] + Math.sin(a) * Math.cos(f) * r, C[1] + Math.sin(f) * r, C[2] + Math.cos(a) * Math.cos(f) * r] }
  cm(k, () => {
    const half = [0, .12, .24, .36, .46, .54, .6, .66, .72, .78, .84, .9, .96, 1.1, 1.3, 1.6, 1.95, 2.3, 2.7, PI], Q = [...half.slice(1).reverse().map(a => .5 - a / 2 / PI), ...half.map(a => .5 + a / 2 / PI)]
    surf(k, at, { m, ps: [0, .06, .14, .24, .36, .48, .6, .72, .84, .93, 1], qs: Q, id, turn: true }); ribs(k, at, Array.from({ length: 44 }, (_, i) => (i + .5) / 44).filter(q => Math.abs(Math.abs(q - .5) - .115) > .03), .1, .9, { m, id, w: .0035, n: 8 })
    // the turned edge around the face
    k.tube(Array.from({ length: 25 }, (_, i) => at(.008, .5 + (i / 24 - .5) * .36, .12)), .5, { m, n: 6, step: 1 })
    if (neck) { const ring = (p, q, d = 0) => { const a = q * 2 * PI, c = Math.cos(a), s = Math.sin(a), back = (1 - c) / 2, up = -.6 + 5.4 * back ** .8, y = up + (-7.6 - up) * p, w = Math.sin(p * 4 * PI * .97 + .3 + .5 * Math.sin(a + 1)), r = .9 * Math.abs(w) ** .6 + d; return [s * (7.3 + .8 * p + r), y + .4 * Math.sin(a * 2 + p * 9), (c > 0 ? 7.6 : 7.9) * c + .9 * p + c * r - .1] }; surf(k, ring, { m, ps: 20, qs: 24, id: id + 1, turn: false }); ribs(k, ring, Array.from({ length: 40 }, (_, i) => (i + .5) / 40), .02, .98, { m, id: id + 1, w: .004, n: 16 }) }
  })
}

/**
 * The cap comforter as the raiders of 1943 wear it: a knitted tube pushed into itself, a tall turned-up band around the head, and the closed end of it stands up, flops over and hangs beside the band. side: 1 over his left ear, -1 over his right. m: its slot.
 */
export const capTail = (k, { m = 'panel', side = -1, id = 78 } = {}) => {
  // the middle line of the tube [x, y, z], how wide it is along the head and across
  const L = [[0, 19.4, -.6, 10.7, 9.6], [0, 23.2, -.7, 10.5, 9.4], [.2, 26, -.8, 9.6, 8.5], [1.4, 28.6, -1.1, 8.3, 6.6], [4.4, 30.9, -1.6, 7.3, 4.6], [8.6, 31.1, -2.2, 6.7, 3.3], [12.2, 28.9, -2.8, 6.4, 2.6], [14.3, 25, -3.4, 6.3, 2.2], [15.2, 20.6, -3.8, 6.2, 1.8], [15.3, 16.9, -4, 5.8, 1.4], [15.3, 15.8, -4, 4.2, .5]]
  const row = t => { const x = Math.max(0, Math.min(.9999, t)) * (L.length - 1), i = Math.floor(x), f = x - i, g = j => L[Math.max(0, Math.min(L.length - 1, j))]; return L[i].map((_, c) => { const [A, B, C, E] = [g(i - 1), g(i), g(i + 1), g(i + 2)].map(r => r[c]); return .5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - E) * f * f + (3 * B - A - 3 * C + E) * f ** 3) }) }
  const tube = (p, q, d = 0) => { const a = q * 2 * PI, [x, y, z, w, h] = row(p), e = row(p + .02), o = row(p - .02), t = unit([e[0] - o[0], e[1] - o[1], 0]), n = [t[1], -t[0]], b = 1 + .03 * Math.sin(a * 3 + p * 11) * Math.min(1, p * 3), c = Math.cos(a) * (w * b + d), r = Math.sin(a) * (h * b + d); return [side * (x + n[0] * r), y + n[1] * r - 1.2 * p * p * Math.cos(a), z + c] }
  const band = (p, q, d = 0) => { const a = q * 2 * PI, c = Math.cos(a), s = Math.sin(a), [dy, r] = [[-.2, -.5], [-.5, .35], [.2, .85], [3.2, 1.0], [5.9, .95], [6.9, .55], [6.6, -.1]].reduce((v, e, i, A) => { const x = p * (A.length - 1) - i; return x >= 0 && i < A.length - 1 ? [e[0] + (A[i + 1][0] - e[0]) * Math.min(1, x), e[1] + (A[i + 1][1] - e[1]) * Math.min(1, x)] : v }, [0, 0]); return [s * (9.75 + r + d), 15.6 + dy + 1.1 * c - .8 - .7 * Math.max(0, -c) + .25 * Math.sin(a * 2 + 1), c * ((c > 0 ? 10.7 : 11.4) + r + d) - .6] }
  const out = side < 0
  cm(k, () => { surf(k, tube, { m, ps: 18, qs: 22, id, turn: !out }); surf(k, band, { m, ps: [0, .17, .34, .5, .67, .84, 1], qs: 26, id: id - 1, turn: true }); ribs(k, band, Array.from({ length: 46 }, (_, i) => (i + .5) / 46), .2, .82, { m, id: id - 1, w: .0036, n: 3 }); ribs(k, tube, Array.from({ length: 30 }, (_, i) => (i + .5) / 30), .12, .95, { m, id, w: .005, n: 9, dark: .22 }) })
}
/**
 * For over of D.blouse({ neck: 'open' }): the blouse not buttoned at all. Its two halves fall apart and fold back a little; below it a leather jerkin and, across the breast, the life belt: a flat rubber tube in cloth, from its lower edge hangs the hose with a brass mouthpiece. m: serge, under: leather, belt: the life belt, or null.
 */
export const openFront = ({ m = 'main', under = 'frame', belt = 'rubber', brass = 'glass', low = .06 } = {}) => (k, S) => {
  const w = y => .3 + .2 * Math.max(0, Math.min(1, (y - .1) / 1.6)) + .07 * Math.sin(y * 2.4), at = (y, v, h) => S(S.to(y), v, h), mixed = (a, b, p) => a + (b - a) * p
  surf(k, (p, q) => { const t = q * 2 - 1, y = mixed(2.2 - .2 * (1 - t * t) ** .7, low, p), e = Math.max(0, Math.min(1, (1.95 - y) / .3)); return at(y, t * (w(y) + .06 * e - .05), .034 + .046 * e) }, { m: under, ps: 12, qs: 8, id: 91 }); for (const y of [1.76, .5]) D.hornButton(k, S, y, .02, { m: under, d: y > 1.7 ? .06 : .085 }); pen(k, S, [[2.1, -.1], [1.1, -.1], [low + .05, -.1]], .016, { even: true, d: .092 })
  if (belt) {
    const B = (p, q, d = 0) => { const t = q * 2 - 1, y = mixed(1.5, .76, p) - .1 * Math.cos(t * 1.3) * (p - .5); return at(y, t * .54, .07 + d + .13 * Math.sin(PI * p) ** .75 * (1 - t ** 8)) }; surf(k, B, { m: belt, ps: 9, qs: 12, id: 92 })
    ribbon(k, Array.from({ length: 13 }, (_, i) => { const t = i / 12, q = .17 + .66 * t, p = .5 - .26 * Math.sin(PI * t), a = B(p, q, .006), b = B(p, q, .1); return [a, unit(sub(b, a))] }), .045, .02, { m: 'ink', id: 92 })
    const h = (y, v, d) => at(y, v, d); k.tube([h(.84, .2, .12), h(.62, .22, .22), h(.3, .2, .24), h(-.02, .17, .26), h(.02, .17, .26).map((c, i) => c + [.02, -.52, .1][i])], .05, { m: belt, n: 7, step: 2 }); const e = h(.02, .17, .26).map((c, i) => c + [.02, -.54, .1][i]); k.at(...e, () => k.lathe([[0, -.24], [.05, -.24], [.05, -.19], [.035, -.17], [.06, -.12], [.06, -.03], [.045, 0], [0, .01]], { n: 8, m: brass }))
  }
  // the two edges that fold back
  for (const s of [1, -1]) { const E = (p, q, d = 0) => { const y = mixed(2.06, low, p), v = s * (w(y) + .05 * Math.sin(p * 9 + s) * p + .25 * q); return at(y, v, .06 + d + (.13 - .04 * Math.sin(p * 7)) * (1 - q) ** 1.4) }; surf(k, (p, q) => E(p, q, .025), { m, ps: 12, qs: 4, id: 66, turn: s < 0 }); surf(k, (p, q) => E(p, q), { m, ps: 12, qs: 4, id: 66, turn: s > 0 }); surf(k, (p, q) => E(p, 0, .025 * (1 - q)), { m, ps: 12, qs: 1, id: 66, turn: s > 0 }) }
}
/** The leather jerkin of uk-rifle-section.js worn with its lowest button undone: below the belt its two halves swing apart in front, their corners hang low. lift: [v, how high, how wide] the place where a hand in the trouser pocket pushes the hem up. */
export const openJerkin = ({ long = 1.62, lift = [1.25, .62, .42], m = 'rubber', worn = 'frame', ...o } = {}) => { const J = jerkin({ m, worn, ...o }); return { ...J, pelvis(k) {
  const fat = .1, S = cloth(k, [[-.1, .02, .93 + fat, .68 + fat, .59 + fat, 2.3], [.12, .02, .96 + fat, .7 + fat, .64 + fat, 2.3], [.3, .02, 1.0 + fat, .72 + fat, .69 + fat, 2.3]], { m, n: 24, seg: 1, id: 65 })
  const at = (p, q, d = 0) => { const g = .03 + .36 * p ** 1.2, a = -.13 + g + (2 * PI - 2 * g) * q, c = Math.cos(a), s = Math.sin(a), near = Math.exp(-(((Math.min(q, 1 - q)) / .07) ** 2)), t = Math.atan2(s, c), up = lift ? lift[1] * Math.exp(-(((t - lift[0]) / lift[2]) ** 2)) : 0, L = long - up + .1 * near * p, w = 1.07 + .3 * p ** .7 + .12 * up * p, z = c > 0 ? .8 + .24 * p + .1 * near * p : .76 + .36 * p ** .6, r = 1 + (.022 * Math.sin(a * 7 + 1) + .016 * Math.sin(a * 11)) * p + d; return [s * w * r, -.2 - (L - .2) * p, .02 + c * z * r] }
  surf(k, (p, q) => at(p, q), { m, ps: 7, qs: 30, id: 65 }); surf(k, (p, q) => at(p, q, -.02), { m: 'frame', ps: 7, qs: 30, id: 64, turn: true }); ribbon(k, Array.from({ length: 31 }, (_, i) => { const p = at(.985, i / 30, .006), a = at(.985, i / 30, .1); return [p, unit(sub(a, p))] }), .07, .02, { m: worn, id: 65 }); for (const q of [0, 1]) ribbon(k, Array.from({ length: 8 }, (_, i) => { const p = at(i / 7, q ? .996 : .004, .006), a = at(i / 7, q ? .996 : .004, .1); return [p, unit(sub(a, p))] }), .06, .02, { m: worn, id: 65 })
  return S
} } }

/** A basic pouch of 1937 that hangs slack and half empty, as in the photographs of patrols at Anzio: its flap is not fastened and lies crumpled over the mouth, the strap of the flap sticks out. In centimetres around the middle of its upper edge. */
export const slackPouch = (k, { m = 'trim', metal = 'glass' } = {}) => {
  sack(k, 13, 21.5, 5.6, { m, e: 7, top: .93, low: .9, n: 14 }); const lid = (p, q, d = 0) => { const x = (q * 2 - 1), e = Math.sin(q * 9 + 1) * .5; return [x * (6.4 + .5 * p), 1.1 - 7.2 * p ** 1.3 + e * p - .8 * x * p, 5.2 + 1.2 * Math.sin(p * PI * .8) + .5 * Math.sin(q * 13 + p * 4) * p - 5 * (1 - p) ** 3 + d] }
  surf(k, (p, q) => lid(p, q, .35), { m, ps: 6, qs: 12, id: 88 }); surf(k, (p, q) => lid(p, q), { m, ps: 6, qs: 12, id: 88, turn: true }); surf(k, (p, q) => lid(1, q, .35 * (1 - p)), { m, ps: 1, qs: 12, id: 88 })
  ribbon(k, [[[1.5, -3.4, 6.8], [0, .3, 1]], [[1.9, -6.4, 7.2], [0, 0, 1]], [[2.5, -8.8, 6.9], [.1, -.3, 1]]], 2.6, .4, { m, id: 89, under: true }); k.at(.2, -8.8, 5.5, () => k.lathe([[.9, 0], [.7, .5], [0, .6]], { axis: 'z', n: 7, m: metal })); k.at(0, -17, 5.9, () => k.box(11.4, .3, .3, { m: 'ink', b: 0 }))
}

/** The trousers of the battledress without anklets: the ends are buttoned close and fall in a fold over the boots. */
const loose = D.serge({ wear: Object.assign((k, b, s, S) => { pen(k, S, [[-1.86, .5], [-1.95, 1.3], [-1.9, 2.2]], .03); button(k, S, -2.0, 1.1, { m: 'frame', r: .8 }) }, { boots: { shaft: 7 } }), to: 2.08, puff: .12 })

// ---------------------------------------------------------------- what the men of the desert raiders wear on their heads
/** A full beard of some months on the face drawn before it: give that one beard: ['moustache', 1]. m: its slot, long: how far it stands off the chin, in centimetres. */
export const fullBeard = (k, { m = 'frame', long = 2.3, id = 70 } = {}) => { const H = k.skin?.H; if (!H) return; cm(k, () => { k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const t of partOf(H, q => beardAt(q) - .14)) k.tri(...t.map(([p, n, f]) => { const g = Math.min(1, f / .55), chin = Math.exp(-(((p[1] - 1.5) / 3.2) ** 2)) * Math.exp(-((p[0] / 5) ** 2)), d = .08 + (.75 + long * chin) * g ** .7 * (1 + .16 * Math.sin(p[0] * 2.3 + p[1] * 1.1) + .1 * Math.sin(p[1] * 3.1 + p[2] * 2)); return p.map((x, i) => x + n[i] * d * (i === 1 && p[1] > 4 ? .5 : 1) + (i === 1 ? -.7 * chin * g : 0)) }), t.map(([p, n]) => unit([n[0] + .3 * Math.sin(p[0] * 2.3 + p[1]), n[1] - .2, n[2]]))) }) }) }
/**
 * The Arab headdress as the men of the desert raiders wear it: a square of thin cotton over the head, its front edge a small eave above the brow, the sides falling beside the cheeks over the shoulders and down the back, held by two thick double rings of black wool. In the frame of head(k), after face(). m: the cloth, ring: the wool.
 */
export const headcloth = (k, { m = 'trim', ring = 'rubber', id = 80 } = {}) => {
  const H = k.skin?.H; if (!H) return
  const mid = (a, b, t) => a + (b - a) * t, C = [0, 14, -.8], skull = knitted(H, C), clampTo = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x)
  // how low its edge hangs at the angle a: over the brow, beside the face, behind. His right side is thrown back over the shoulder
  const edge = a => { const v = Math.abs(a), o = a < 0 ? .16 : 0, t = ease(clampTo((v - .74 - o) / .26)); return mid(16.9 - .5 * v, mid(a < 0 ? -8 : -12, -10, ease(clampTo((v - 1.9) / 1.2))) - 7 * ease(clampTo((v - 1.6) / 1.2)), t) }
  const at = (p, q, d = 0) => {
    const a = (q * 2 - 1) * PI, c = Math.cos(a), s = Math.sin(a), v = Math.abs(a), brow = 18.3 + 1.1 * c
    if (p < .42) { const f = mid(PI / 2, Math.atan2(brow - C[1], 10.4), p / .42), r = mid(skull(0, PI / 2), skull(a, f), Math.min(1, p * 9)) + 1.0 + 1.3 * ease(clampTo((f - .55) / .7)) + .25 * Math.sin(a * 5 + f * 3) * (1 - p / .42) ** .5 * p * 3 + d; return [C[0] + s * Math.cos(f) * r, C[1] + Math.sin(f) * r, C[2] + c * Math.cos(f) * r] }
    const t = (p - .42) / .58, e = edge(a), y0 = mid(brow, e, t), f = Math.atan2(brow - C[1], 10.4), r0 = (skull(a, f) + 1.0) * Math.cos(f), drop = clampTo((brow - y0) / 26), eave = v < 1 ? 2.3 * Math.sin(Math.min(1, t) * PI / 2) * (1 - ease(clampTo((v - .5) / .5))) : 0
    const side = Math.exp(-(((v - 1.5) / .6) ** 2)), back = clampTo((-c - .1) / .8), r = r0 + eave + .7 * Math.min(1, t * 6) + drop ** 1.25 * (10 * side + 8.2 * back) + (1.1 * Math.sin(a * 7 + 1 + drop * 2.4) + .7 * Math.sin(a * 12 - drop * 2)) * drop ** .6 * (v > .9 ? 1 : .35) + d
    const X = s * r, Z = C[2] + c * r + 1.6 * drop * side * (a < 0 ? -.6 : 1), u = Z + 4.6, top = Math.abs(u) < 9 ? -10.8 + Math.sqrt(81 - u * u) + 2.2 * Math.max(0, 1 - Math.abs(X) / 13) + 1.2 : -99
    // on the shoulder it lies
    return [C[0] + X, Math.max(y0, top + .3 * Math.sin(a * 9) + d), Z]
  }
  const half = [0, .15, .3, .45, .6, .72, .78, .84, .9, .96, 1.02, 1.1, 1.17, 1.3, 1.5, 1.7, 1.9, 2.1, 2.3, 2.5, 2.7, 2.9, PI], Q = [...half.slice(1).reverse().map(a => .5 - a / 2 / PI), ...half.map(a => .5 + a / 2 / PI)], P = [0, .1, .2, .3, .36, .42, .46, .52, .6, .7, .8, .9, 1]
  cm(k, () => {
    surf(k, at, { m, ps: P, qs: Q, id }); surf(k, (p, q) => at(p, q, -.35), { m, ps: P.slice(5), qs: Q, id: id + 1, turn: true }); surf(k, (p, q) => at(1, q, -.35 * p), { m, ps: 1, qs: Q, id })
    // the two rings, each of two cords bound together at short ways
    for (const [h, R] of [[.8, 1.3], [3.3, 1.25]]) for (const n of [0, 1]) surf(k, (p, q) => { const a = q * 2 * PI, c = Math.cos(a), s = Math.sin(a), y = 18.3 + 1.1 * c + h + (n - .5) * 1.25, f = Math.atan2(y - C[1], 10.2), r = (skull(a, f) + 1.1) * Math.cos(f) + .75 + .3 * Math.max(0, .3 - c), g = p * 2 * PI, w = R * .62 * (.8 + .2 * Math.abs(Math.sin(a * 5.5 + n * .5)) ** .5); return [C[0] + s * (r + Math.cos(g) * w), y + Math.sin(g) * w * 1.05 + .25 * Math.sin(a * 3 + n), C[2] + c * (r + Math.cos(g) * w)] }, { m: ring, ps: 6, qs: 33, id: 82 + (h > 2 ? 2 : 0) + n })
  })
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

// A Bren gunner of No. 9 Commando in the beachhead of Anzio, 5 March 1944, equipped for a patrol: a knitted hood of wool around his head and neck, the collar of his battledress out over a leather jerkin whose skirt hangs open, one web pouch slack and low on the belt. The Bren hangs on its sling across his front, the magazine to his right, the muzzle beside his left shoulder; the left hand is in the pocket of his trousers.
const SLUNG = { place: [-.86, -.92, 1.16], rot: turned([.64, .77, -.05], [-.77, .62, .1]) }
models['uk-inf-commando-bren'] = {
  family: 'uk-commandos', real: true,
  paint: { main: '#6f6143', panel: '#575339', trim: '#a49b73', frame: '#70492c', metal: '#3a3c3d', rubber: '#735439', glow: '#ffffff', accent: '#d8a683', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { ...SLUNG, right: [-.9, -.3, -.6], left: [.8, -.1, -.9], palm: [-.3, -.6, .7], free: true }, bones: { hip: [.54, 5.36], waist: 6.26, foot: [.6, .55, -.6], bow: .02, chest: .1 }, look: -.5,
    left: { at: [.98, -1.72, .62], rot: [PI / 2 - .5, -.35, 0] }, hand: (k, q) => { if (q.bar !== 1.2) hand(k, q) },
    gun: { ...bren, trigger: false, grip: { at: [0, -3.2, -18], bar: [0, -.16, .98], thick: 2.9 } }, coat: openJerkin(), legs: D.serge({ pockets: false, more(k, s, S) { if (s > 0) hang(k, S, -.95, 1.75, () => k.at(0, 0, 1.1, () => k.lathe([[0, -21], [.6, -20.6], [.85, -19.6], [.95, 8]], { n: 8, m: 'metal' }), [0, 0, -.06]), { off: .5 }) } }),
    head: k => { face(k, { who: 'd', beard: .3, tired: .7, look: -.15 }); hood(k) },
    belt(k, S) { D.belt37(k, S); hang(k, S, BELT + .12, around(S, BELT, .085), () => slackPouch(k), { off: .6, turn: -.07 }) },
    chest(k, S) { const g = p => D.toChest(SLUNG, { bow: .02, chest: .1 }, p, [0, -3.2, -18]); D.overShoulder(k, S, [{ at: g([1.6, -9.6, -30]), n: [-.6, .3, .7] }, { at: g([2.6, -2, -31]), n: [-.8, .2, .4] }, [.8, -1.7], [1.2, -2.3], [1.62, -2.85], [1.9, -3.4], { x: .55, z: -.3 }, { x: .62, z: -.02 }, { x: .66, z: .2 }, { at: g([1.4, -5, 53]), n: [.3, .2, .9] }], 3.6, { m: 'trim', h: .45, d: 1, under: true }) },
    more: D.stance({ left: [.66, .72, .16], right: [.6, -.5, .42], tilt: -.02 }),
  }),
}

// A man of No. 9 Commando in the night raid at the mouth of the Garigliano, 29 December 1943: crouching, the Thompson M1928A1 with its finned barrel ready at the hip. A knitted cap comforter whose end flops over his right ear, burnt cork on the face; the battledress blouse hangs open over a leather jerkin and the life belt he came ashore with, its hose with the brass mouthpiece dangles at the waist. The trousers fall loose on the boots.
models['uk-inf-commando-thompson'] = {
  family: 'uk-commandos', real: true,
  paint: { main: '#6b5e41', panel: '#5d5337', trim: '#9f966e', frame: '#62462f', metal: '#3b3d3e', rubber: '#4d463c', glow: '#ffffff', accent: '#c9987a', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.0, .22, 1.02], rot: [.16, .3, -.06], right: [-.6, -.5, -.7], left: [.75, -.7, .1] }, bones: { hip: [.58, 4.62], waist: 5.46, foot: [.84, 1.3, -1.25], bow: .32, chest: .34 }, look: -.42,
    gun: { ...tommy, grip2: tommyGrip }, gunOptions: { strap: 'trim', fore: 'grip' }, coat: D.blouse({ over: openFront(), straps: true }), legs: loose,
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: .5, tired: .9, look: -.2 }); cork(k); capTail(k) }, [-.16, 0, -.03]),
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, -.3), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }) },
    chest(k, S) { D.straps37(k, S, { x: .66, pack: false, d: 1.2 }); k.mirror(() => hang(k, S, .7, .86, () => D.pouch37(k), { off: .5 })) },
    more: D.stance({ left: [.72, 1.25, .1], right: [.74, -1.15, .55], lean: .02 }),
  }),
}

// A man of the 1st Special Air Service, back from three months behind the lines with a patrol of jeeps, southern Tunisia, 18 January 1943: Arab headdress with two thick rings of black wool, a full beard, a drill shirt open at the neck with its sleeves turned up, wide shorts, grey socks rolled over his boots. Dagger and revolver at the web belt. He stands at ease, the butt of his rifle on the ground.
models['uk-inf-sas'] = {
  family: 'uk-commandos', real: true,
  paint: { main: '#b49d70', panel: '#9a8257', trim: '#b5a57c', frame: '#5d4029', metal: '#3b3d3e', rubber: '#26221f', glow: '#ffffff', accent: '#bf8b66', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.34, -.56, 1.12], rot: turned([.1, 1, -.1], [.3, -.05, -1]), right: [-.3, -.3, -1], palm: [-.5, 0, -.9], free: true }, bones: { ...STAND, chest: -.12 }, look: .3,
    left: { at: [1.12, -.28, .42], rot: [PI / 2 - .9, -.7, .1] },
    gun: { ...smle, trigger: false, grip: { at: [0, -.6, 68], bar: [0, 0, 1], thick: 2.5 } }, coat: shirtKD(), legs: shortsKD({ below: rolledSocks() }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'b', beard: ['moustache', 1], tired: .9, look: .1 }); fullBeard(k); headcloth(k) }, [-.02, 0, .03]),
    belt(k, S) { D.belt37(k, S); hang(k, S, BELT - .02, around(S, BELT, -.2), () => D.pistolCase(k), { off: 1 }); hang(k, S, BELT + .1, around(S, BELT, .09), () => k.at(0, 0, 0, () => D.dagger(k), [0, 0, .3]), { off: .8 }) },
    more: D.stance({ left: [.78, .35, .22], right: [.62, -.2, .34], tilt: .03 }),
  }),
}
