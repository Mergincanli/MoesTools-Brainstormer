// German men with a task of their own: the medical orderly and the forward observer. Also the two leather pouches, the large flask and the badge of a medic, for whoever has them.
import { CatmullRomCurve3, Euler, Matrix4, Vector3 } from 'three'
import { cross as times, lerp, unit } from '../../forms.js'
import { STAND, soldier, trousers, wraps, helmets, ribbon, around, BELT, CM, hand } from './people.js'
import { mp40Shut } from './de-assault-troops.js'
import { cap43, kit, pale, rest, sleeve, tiredFace, tunic } from './de-dress.js'
import { SPLINTER, dyed } from './de-dress-special.js'
import { overKnee } from './de-engineers.js'
import { GLASSES, glassesCord, onHead, posedHand, roundFingers } from './de-officers.js'
import { smockOverBlouse } from './de-panzergrenadiers.js'
import { acrossBack } from './de-paratroopers.js'
import { brassard, redCross } from './us-crews-and-specialists.js'
import { painted, sewn, toned } from './us-dress.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** Draws fn at the place p with its own axes: x to its left, y up, z forward, as seen from the frame now. */
const turned = (k, p, x, y, z, fn) => { const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(...[x, y, z].map(v => new Vector3(...v))), 'YXZ'); k.at(...p, fn, [e.x, e.y, e.z]) }
/** A strap that hangs loose: a soft line through places with their normals, [[place, normal], ...]. */
const slack = (k, L, w, { m = 'metal', n = 3, h = .28 } = {}) => { const C = new CatmullRomCurve3(L.map(p => new Vector3(...p[0])), false, 'centripetal'), N = (L.length - 1) * n; ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const t = i / N * (L.length - 1), a = Math.min(L.length - 2, Math.floor(t)); return [C.getPoint(i / N).toArray(), unit(L[a][1].map((x, q) => lerp(x, L[a + 1][1][q], t - a)))] }), w, h, { m }) }
/** A box of leather or cloth whose outline seen from above is a rectangle with round front corners: w wide, d deep from z = 0, c: how round. */
const bean = (w, d, c, n = 4) => { const a = w / 2, arc = (x, s) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI / 2; return s > 0 ? [x + c * Math.sin(t), d - c + c * Math.cos(t)] : [x - c * Math.cos(t), d - c + c * Math.sin(t)] }); return [[-a, 0], ...arc(-a + c, -1), ...arc(a - c, 1), [a, 0]] }

// ================================================================ the medical orderly
/**
 * The pouch of a medic, of which he has two on the belt: thick brown leather, 17 cm wide, 11 high and 7 deep, its front corners round. The lid lies over it like that of a box, a strip sewn on with two seams holds it in front; on each short side a strap comes down from the lid to a stud. In centimetres around the middle of its back at the height of the belt, for rest(). m: leather, thread: the seams, stud.
 */
export const medicPouch = (k, { m = 'frame', thread = 'trim', stud = 'glass', w = 17, h = 11, d = 7 } = {}) => {
  const top = 3.2, low = top - h
  k.loft([[low, .95], [low + .7, 1], [top - 1, 1]].map(([y, s]) => ({ y, p: bean(w * s, d * s, 2.6) })), { m, soft: false })
  k.loft([[top - 3.4, 1], [top - 3.1, 1.02], [top - .5, 1.02], [top + .5, .94], [top + .8, .78]].map(([y, s]) => ({ y, p: bean((w + .9) * s, (d + .7) * s, 3).map(([x, z]) => [x, z + (1 - s) * 3]) })), { m, soft: false })
  // the strip in front with its two seams, the seam around the lower edge
  k.at(0, top - 4.5, d + .02, () => k.box(w * .62, 2.3, .5, { m, b: .1 })); const seam = (x0, x1, y, z, n) => { for (let i = 0; i < n; i++) k.at(lerp(x0, x1, (i + .5) / n), y, z, () => k.box(.62, .16, .1, { m: thread, b: 0 })) }
  k.one(() => { for (const y of [top - 3.9, top - 5.1]) seam(-w * .29, w * .29, y, d + .3, 9); seam(-w * .32, w * .32, low + 1.1, d + .05, 10) })
  for (const s of [1, -1]) { k.at(s * (w / 2 + .45), top - 4.3, d * .46, () => k.box(.5, 7.2, 2, { m, b: .15 })); pale(k, () => k.at(s * (w / 2 + .7), top - 6.1, d * .46, () => k.lathe(s > 0 ? [[.6, 0], [.5, .5], [0, .6]] : [[0, -.6], [.5, -.5], [.6, 0]], { axis: 'x', n: 7, m: stud }))) }
}
/**
 * The large flask of a medic for the wounded, about one litre and a half: egg-shaped and flat, in brown felt, in a harness of black straps: one around it near the top, one lengthwise around its flat sides, one along each narrow edge. In centimetres around its middle, its neck up, a flat side to the front.
 * felt, web: their slots. open: the cup and the stopper are off. loop: the line of its carrying strap from his left edge to the right one, as places, or null.
 */
export const bigFlask = (k, { felt = 'glow', web = 'metal', steel = 'metal', neck = 'rubber', open = true, loop = null } = {}) => {
  const L = [[0, -9.3], [2.6, -9.1], [5.2, -7.9], [6.9, -5.3], [7.6, -1.9], [7.5, 1.4], [6.6, 4.5], [5.1, 7], [3.3, 8.5], [2.1, 9.3]], F = .62, r = y => { let i = 0; while (i < L.length - 2 && y > L[i + 1][1]) i++; return lerp(L[i][0], L[i + 1][0], clamp((y - L[i][1]) / (L[i + 1][1] - L[i][1]), 0, 1)) }
  const on = (a, y, d = .15) => { const R = r(y), e = .2, g = (r(y + e) - r(y - e)) / (2 * e), n = unit([Math.sin(a), -g, Math.cos(a) / F]); return [[Math.sin(a) * R + n[0] * d, y + n[1] * d, Math.cos(a) * R * F + n[2] * d], n] }
  k.at(0, 0, 0, () => k.lathe(L, { n: 18, m: felt, soft: true }), [0, 0, 0], [1, 1, F])
  if (open) { k.lathe([[1.75, 8.9], [1.75, 11.6], [1.45, 11.7]], { n: 10, m: neck }); k.lathe([[1.45, 11.7], [1.3, 10.4], [0, 10.2]], { n: 10, m: 'ink' }) } else bakeliteCup(k, { at: [0, 8.9, 0] })
  const ring = Array.from({ length: 21 }, (_, i) => on(i / 20 * 2 * PI, 4.0)); ribbon(k, ring, 1.7, .3, { m: web })
  const down = a => [5.4, 2, -2, -5.4, -7.9].map(y => on(a, y, .4)); ribbon(k, [...down(0), [[0, -9.6, 0], [0, -1, 0]], ...down(PI).reverse()], 1.6, .3, { m: web })
  for (const s of [1, -1]) { ribbon(k, [[s * PI / 2, 4.6], [s * PI / 2, 1], [s * PI / 2, -3], [s * PI / 2, -6.6], [s * PI / 2, -8.6]].map(([a, y]) => on(a, y, .5)), 1.6, .3, { m: web }); const [p, n] = on(s * PI / 2, 4.2, .5); pale(k, () => turned(k, p, [0, 0, -s], unit([-n[1] * s, Math.abs(n[0]), 0]), unit([n[0], n[1], 0]), () => { for (const y of [-1, 1]) k.at(0, y, .2, () => k.box(2.2, .4, .4, { m: steel, b: 0 })); for (const x of [-1, 1]) k.at(x, 0, .2, () => k.box(.4, 2, .4, { m: steel, b: 0 })) })) }
  if (loop) ribbon(k, loop, 1.3, .28, { m: web })
}
/** The cup of that flask, black bakelite with a wide lip, its opening up: 0 is the middle of its edge. at: with its opening down on the flask there. tea: the slot of what is in it, or null. */
export const bakeliteCup = (k, { m = 'metal', tea = null, at = null } = {}) => {
  const P = [[0, -7.7], [2.3, -7.7], [2.55, -7.3], [2.95, -1.2], [3.5, -.35], [3.6, 0]], go = () => { k.lathe(P, { n: 14, m }); k.lathe([[3.6, 0], [3.3, .05], [2.85, -1.1], [2.75, -1.5]], { n: 14, m: 'ink' }); if (tea) k.lathe([[2.8, -1.45], [0, -1.4]], { n: 12, m: tea }) }
  if (at) k.at(...at, go, [PI, 0, 0]); else go()
}
/** The badge of trained medical men on the lower right sleeve, 6 cm: an upright staff, a snake that winds up around it in two and a half turns and looks over its top, yellow on a round dark blue-green ground. F: the sleeve as sewn() gives it, ground, m: their slots. */
export const medicBadge = (F, { ground = 'ink', m = 'trim' } = {}) => {
  F.area(Array.from({ length: 24 }, (_, i) => [Math.sin(i / 12 * PI) * 3.1, Math.cos(i / 12 * PI) * 3.1]), ground, .03); F.area([[-.24, 2.45], [.24, 2.45], [.2, -2.6], [-.2, -2.6]], m, .1)
  // from the thin tail below to the neck, which bends to the front; the head is thicker than the neck
  const N = 30, mid = t => [Math.sin(t * PI * 3.5) * lerp(.75, 1.3, t), lerp(-2.35, 1.55, t)], P = Array.from({ length: N + 1 }, (_, i) => mid(i / N)), wide = i => lerp(.08, .21, Math.min(1, i / N * 2.2))
  for (let i = 0; i < N; i++) { const side = (i, q) => { const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(N, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [P[i][0] - (b[1] - a[1]) / l * q * wide(i), P[i][1] + (b[0] - a[0]) / l * q * wide(i)] }; F.area([side(i, 1), side(i + 1, 1), side(i + 1, -1), side(i, -1)], m, .14) }
  const [x, y] = P[N]; F.area([[x - .25, y - .2], [x - .4, y + .25], [x - .05, y + .7], [x + .75, y + .62], [x + 1.15, y + .25], [x + .3, y + .12]], m, .16)
}
/**
 * He pours from the large flask into its cup, for both hands: the right one lies on the flask from above, the left one holds the cup. In centimetres around the middle of the edge of the cup: x to his left, y up, z forward. way: where the neck of the flask points, over: where it ends above the cup, roll: how far the flask is turned around its own length, turn: how far the left hand goes around the cup. The hands themselves: CUP_HAND.
 */
export const pouring = ({ way = [.89, -.4, -.25], over = [-1.9, 4.6, .6], roll = -.69, turn = .38, ...o } = {}) => {
  const Y = unit(way), U = unit([0, 1, 0].map((x, i) => x - Y[i] * Y[1])), side = times(Y, U), up = U.map((x, i) => x * Math.cos(roll) + side[i] * Math.sin(roll)), X = up.map(x => -x), Z = times(X, Y), C = over.map((x, i) => x - Y[i] * 11.7), at = (x, y, z) => C.map((c, i) => c + X[i] * x + Y[i] * y + Z[i] * z)
  return { len: 30, trigger: false, muzzle: 0, grip: { at: at(-3.5, -1.4, 0), bar: Y, back: up, thick: 4.1 }, grip2: { at: [1 * Math.cos(turn) + 1.6 * Math.sin(turn), -5.5, 1 * Math.sin(turn) - 1.6 * Math.cos(turn)], bar: [0, 1, 0], back: [Math.cos(turn), 0, Math.sin(turn)], thick: 3, fixed: true }, draw(k) {
    bakeliteCup(k, { tea: 'frame' }); toned(k, { glow: ['trim', .3], rubber: ['glass', .5] }, () => turned(k, C, X, Y, Z, () => bigFlask(k, { ...o })))
    // its carrying strap hangs down in a loop
    const A = at(7.9, 4.2, 0), B = at(-7.9, 4.6, 0), D = at(2, -2, 5.6), low = A[1] - 19, out = p => unit(p.map((x, i) => x - C[i])), E = at(-5, 4, 4.9)
    slack(k, [[B, up], [E, out(E)], [at(-1.5, 1.4, 6), Z], [D, Z], [[D[0] + .2, low + 8, D[2] + .6], [0, 0, 1]], [[D[0] + 1.4, low + 1.6, D[2] - .2], [0, 0, 1]], [[(D[0] + A[0]) / 2 + .6, low, (D[2] + A[2]) / 2], [0, 0, 1]], [[A[0] + 1.2, low + 2.6, A[2] + 1], [0, 0, 1]], [[A[0] + .8, low + 10, A[2] + .8], [0, 0, 1]], [A, [0, -.3, 1]]], 1.3)
    // the tea runs over the lip of the neck in a thin bow
    const a = at(1.3, 11.5, 0); k.tube([a, [lerp(a[0], 0, .45), a[1] - .9, a[2] * .7], [lerp(a[0], 0, .8), a[1] * .35, a[2] * .4], [0, -1.6, 0]], .28, { m: 'frame', n: 5, step: 2 })
  } }
}

// The medical orderly of a grenadier company on the Cassino front, Italy, February 1944: behind a wall he pours tea from the large flask into its cup for a wounded man. Helmet with the red cross on a white disc in front and behind, the blouse of 1943 with the dark blue of the medical troops around the shoulder straps, the band with the red cross on the left arm, the yellow badge of a trained medic low on the right sleeve.
// Two brown leather pouches with dressings on the belt, the bread bag behind, canvas gaiters over laced boots. He carries no weapon.
/** The hands for pouring(), as soldier() takes them: the left one closes around the cup, its thumb outside on the near side. */
export const CUP_HAND = (F => (k, q) => q.bar === 3 ? posedHand(k, q, F) : hand(k, q))(roundFingers(2.75, { at: [-1, 1.6], y: { index: 2.6, middle: .8, ring: -1, little: -2.8, thumb: 2.4 }, thick: { thumb: 1.15, little: .7 } }))
const POUR = pouring(), CUP = [.33, .63, 1.78], NURSE = { ...STAND, foot: [.66, .9, -.62], hip: [.54, 5.26], waist: 6.16, bow: .1, chest: .06 }
models['de-inf-medic'] = {
  family: 'de-crews-and-specialists', real: true,
  paint: { main: '#727968', panel: '#b3261f', trim: '#a8996f', frame: '#70442b', metal: '#333437', rubber: '#34518f', glow: '#ffffff', accent: '#dba883', ink: '#161f1d', glass: '#eeebe0' },
  build(rig, u) {
    const T = tunic({ year: 43, piping: 'rubber' }), L = trousers({ m: 'main', fat: .03, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) })
    return soldier(rig, u, {
      pose: { place: CUP.map((x, i) => x + POUR.grip.at[i] * CM), rot: [0, 0, 0], right: [-.79, -.66, -.35], left: [.46, -1.06, -.44] }, bones: NURSE, look: -.1, gun: POUR, hand: CUP_HAND,
      coat: { ...T, upper(k, a, s, b) { const S = T.upper(k, a, s, b); if (s > 0) brassard(k, S); return S }, fore(k, b, s, c) { const S = T.fore(k, b, s, c); if (s < 0) medicBadge(sewn(k, S, -1.35, -PI / 2, { flip: true })); return S } }, legs: L,
      head: k => k.at(0, 0, 0, () => { tiredFace(k, { who: 'a', beard: .35, tired: .9 }); toned(k, { glow: ['main', .3] }, () => helmets.stahlhelm(k, { m: 'glow', id: 72, dress(q, H) { for (const a of [0, PI]) { const F = painted(q, H, a, a ? .5 : .46); F.area(Array.from({ length: 26 }, (_, i) => [Math.sin(i / 13 * PI) * 5.1, Math.cos(i / 13 * PI) * 5.1]), 'glass', .03); redCross(F, { r: 4.8, w: 1.45, d: .2 }) } } })) }, [.3, 0, 0]),
      ...kit({ ammo: null, tin: false, spade: null, bayonet: false, straps: false, bottle: false, canvas: 'trim', buckle: 'main', extra: { belt(k, S) { for (const s of [1, -1]) rest(k, S, BELT, around(S, BELT, s * .135), () => medicPouch(k), { w: 17, h: 9, off: .5 }) } } }),
    })
  },
}

// ================================================================ the forward observer
/**
 * The holster of the flare pistol, black leather with light seams: wide above, where a flap closed by a strap covers the grip, one edge straight down along the barrel, the other one a deep curve to it; the cleaning rod stands in front of it in a small socket. 18 cm wide, 29 high, in centimetres around the middle of its upper edge, for rest(). The barrel lies to the right as one looks at it. m: leather, seam, rod: their slots.
 */
export const flareHolster = (k, { m = 'metal', seam = 'trim', rod = 'glass' } = {}) => {
  const on = (L, z, h, slot, b = 0) => k.at(0, 0, z, () => k.plate(L.map(([x, y]) => [x, -y]), h, { m: slot, b }), [PI / 2, 0, 0]), box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  const curve = [[1.7, -28.4], [1.5, -20], [-.4, -15.6], [-4, -12], [-7.2, -8], [-8.8, -3.6], [-9, 1.6]]
  on([[8.2, 1.6], ...curve.slice().reverse(), [8.2, -28.4]].reverse(), .1, 3.2, m, .8)
  // the barrel makes a round ridge along the straight edge
  k.at(5, 0, 2.2, () => k.lathe([[0, -28.6], [2.7, -28.5], [2.9, -28], [3.2, -8], [3.2, -2]], { n: 10, m }), [0, 0, 0], [1, 1, .9])
  on([[9, 2.4], [-9.5, 2.4], [-9.5, -4.2], [-8.6, -6], [-6.4, -7], [6.2, -7], [8.4, -6], [9, -4.2]].reverse(), 3.4, 2, m, .7)
  k.one(() => { const L = [[8.5, -4.2], [8, -5.6], [6, -6.5], [-6.3, -6.5], [-8.3, -5.6], [-9, -4.2], [-9, 1]], P = L.map(p => [...p, 5.42]); k.tube(P, .11, { m: seam, n: 3, step: 1 }) }); k.one(() => k.tube(curve.slice(0, 5).map(([x, y]) => [x + .8, y + .3, 3.34]), .11, { m: seam, n: 3, step: 1 }))
  on(box(-1.5, .5, -10.4, 2.6), 5.4, .45, m); pale(k, () => on(box(-2.6, 1.6, -4.6, -3.9), 5.8, .5, m, .1))
  // the rod with its ring, its foot in the socket
  pale(k, () => k.one(() => { k.tube([[3.4, -8.6, 5.2], [1.6, -25.4, 3.6]], .32, { m: rod, n: 5, step: 1 }); k.tube([[1.4, -8.6], [5.4, -8.6], [5.9, -8], [5.4, -7.4], [1.4, -7.4], [.9, -8], [1.4, -8.6]].map(p => [...p, 5.2]), .3, { m: rod, n: 4, step: 1 }) })); k.at(1.6, 0, 3.4, () => k.lathe([[0, -28.2], [1.5, -28.2], [1.6, -25], [1.2, -25], [0, -25.1]], { n: 8, m }))
  for (const x of [-5, 4]) on(box(x - 1.1, x + 1.1, -2, 4.4), -.3, .7, m)
}
/** Field glasses held to the eyes with both hands, as soldier() takes a gun: the thumbs below, the fingers over the top. The place comes from atEyes(). */
export const heldGlasses = (() => { const [x, y, z] = GLASSES.grip.at, at = q => ({ at: [q * x, y, z], bar: GLASSES.grip.bar, back: GLASSES.grip.back.map((v, i) => (i ? v : q * v)), thick: GLASSES.grip.thick, fixed: true }); return { len: 20, trigger: false, muzzle: 0, grip: at(-1), grip2: at(1), draw: k => GLASSES.draw(k) } })()
/** The pose for them: bones, look and nod as onHead() takes them, right and left: the ways of the elbows. */
export const atEyes = (bones, { look = .08, nod = 0, right = [-.62, -1, .3], left = [.55, -1, .3] } = {}) => {
  const { at, rot } = onHead({ ...bones, look }, [0, 13.5, 8.5], nod), g = new Vector3(...heldGlasses.grip.at.map(x => x * CM)).applyEuler(new Euler(...rot, 'YXZ')); return { place: g.add(new Vector3(...at)).toArray(), rot, right, left }
}
/** The camouflage smock C with its sleeves pushed up to the middle of the forearm: below them comes the sleeve of the field blouse. wool: its slot, ink, rain: the print as in armySmock(). */
export const sleevesUp = (C, { m = 'main', wool = 'rubber', ink = { b: 'frame', g: 'panel' }, rain = 'panel', pat = SPLINTER, to = .98 } = {}) => {
  const W = sleeve({ m: wool, fat: -.02 })
  return { ...C, fore(k, b, s, bent = .6) {
    const S = W.fore(k, b, s, bent), h = .03 + .06 * bent
    dyed(k, [[-.3, .03, .2, .2, .2], [-.18, .04, .39, .415, .39], [.06, .03, .43, .46, .435], [.45, .01, .43, .445, .44], [to - .2, 0, .42, .43, .43], [to - .04, 0, .38, .385, .385], [to, 0, .35, .36, .36], [to + .005, 0, .29, .3, .3]], { m, n: 14, seg: 1.5, id: s > 0 ? 61 : 62, folds: [[-.14, PI, 2.3, -.06, h * 1.1, .1], [-.4, PI + .2, 2.2, -.2, h, .09], [-.62, .4, 2.6, .14, .05, .08], [-.78, PI, 2.4, -.1, .05, .07]] }, { pat, ink, rain, from: PI, move: [s * 9 + 23, 31 + (s > 0 ? 5 : 19)] }); return S
  } }
}

// The forward observer of a grenadier battalion on the Gothic Line, Italy, September 1944: he stands behind a wall and looks for the guns on the far slope through field glasses in both hands. The field cap of 1943 on his head, the splinter smock over the field blouse, its sleeves pushed up, the grey collar out over it, field grey trousers, canvas gaiters over laced boots.
// His MP 40 hangs across his back with the stock folded, on the belt the magazines left, the flare pistol in its holster right, behind it bread bag and bottle.
const WATCHER = { ...STAND, foot: [.68, .78, -.7], hip: [.54, 5.3], waist: 6.2, bow: .06, chest: .04 }, MP_ON_BACK = acrossBack(mp40Shut, { at: [.18, 1.0, -.99], way: [-.5, .86, -.02], ends: [30, -6], d: 1.7 })
models['de-inf-spotter'] = {
  family: 'de-crews-and-specialists', real: true,
  paint: { main: '#aa9c76', panel: '#4f6440', trim: '#8f855f', frame: '#754832', metal: '#333437', rubber: '#6a7164', glow: '#ffffff', accent: '#d3a07c', ink: '#15120f', glass: '#85765c' },
  build: (rig, u) => soldier(rig, u, {
    pose: atEyes(WATCHER, { look: -.04 }), bones: WATCHER, look: -.04, gun: heldGlasses, hand: (k, q) => posedHand(k, q, GLASSES.fingers),
    coat: overKnee(sleevesUp(smockOverBlouse({ long: 2.4 })), { to: -2.4, far: .5, x: .6, w: .8 }), legs: trousers({ m: 'rubber', fat: .03, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) }),
    head(k) { tiredFace(k, { who: 'b', beard: .6 }); k.at(0, -.06, .05, () => cap43(k, { m: 'rubber', bird: 'main' }), [-.1, 0, -.05], 1.07) },
    ...kit({ ammo: 'mp40', ammoSides: [1], canvas: 'trim', felt: 'glass', buckle: 'rubber', tin: false, spade: null, bayonet: false, straps: false, extra: {
      belt(k, S) { rest(k, S, BELT, around(S, BELT, -.18), () => flareHolster(k, { rod: 'metal' }), { w: 18, h: 28, off: .5 }) }, chest(k, S) { MP_ON_BACK.chest(k, S); glassesCord(k, S, { ...onHead({ ...WATCHER, look: -.04 }, [0, 13.5, 8.5]), bones: WATCHER, collar: { over: .12 } }) }, back: MP_ON_BACK.back,
    } }),
  }),
}
