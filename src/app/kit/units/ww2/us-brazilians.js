// Men of the Brazilian Expeditionary Force, who fought in Italy with the Fifth Army from September 1944 to May 1945. Helmet, webbing, boots and weapons came from the Americans; blouse, trousers and the short coat were their own, of a thick grey-green wool.
// The Springfield M1903 as the infantry had it, for whoever carries one, is here too.
import { CatmullRomCurve3, Vector3 } from 'three'
import { CM, STAND, button, cloth, cm, coats, guns, hand, hang, lay, patch, pen, ribbon, soldier, strap, surf, trousers, trunk } from './people.js'
import { form, hide } from '../../beasts.js'
import { fin, lerp, sub, unit } from '../../forms.js'
import { put } from './rolling.js'
import { bandolier, bayonet, canteen, cartridgeBelt, elbow, fieldFace, firstAid, flat, foldCollar, helmetM1, leggings, openCollar, seam, sewn, toned } from './us-dress.js'
import { patchPocket, shirtTie, stance } from './uk-dress.js'
import { bareFore } from './uk-dress-desert.js'
import { buckleBoots, caseRings, garrisonCap, glasses, hooked, mapCase38 } from './us-officers.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// ================================================================ the rifle
/**
 * The Springfield M1903: a straight slim stock without a pistol grip, wood above the barrel almost to the muzzle with a hump in front of the leaf sight, the upper band with the lug for the bayonet, a bare end of the barrel with the front sight.
 * open: the bolt is turned up and drawn back. strap: the slot of its sling ('trim' web, 'frame' leather), null for none; sag: how many centimetres it hangs away from the wood, for a hand that goes between.
 */
export const m1903 = { len: 110, butt: [0, -8.8, -34.6], finger: [-.3, -4.8, -.6], grip: { at: [0, -5, -8.5], bar: [0, .5, .86], thick: 2.2, wood: { at: [0, -4.2, -8.5], dir: [0, .26, .97], w: 1.8, h: 2.65 } }, grip2: { at: [0, -1.4, 23], bar: [.3, -.1, 1], thick: 2.4, wood: { at: [0, -1.5, 23], dir: [0, 0, 1], w: 2.35, h: 2.2 } }, muzzle: 75.5, draw(k, { strap: st = 'trim', sag = 0, open = false, wood = 'frame', m = 'metal' } = {}) {
  const W = (rows, n = 14) => hide(k, form(rows.map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 2.7])), { m: wood, n, seg: 1 }), turn = (prof, slot = m, n = 10) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m, b = .15) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }))
  W([[-34.2, -2.9, -14.7, 1.9], [-32.8, -2.7, -14.5, 2.2], [-24, -2.3, -11.6, 2.2], [-15, -2, -9, 2], [-12.6, -2.2, -8.2, 1.85], [-9, -1.6, -6.9, 1.8], [-5, -.9, -5.4, 1.85], [-1, -.5, -4, 2.1], [3, -.2, -3.6, 2.35], [14, .5, -3.4, 2.4], [20, .6, -3.3, 2.35], [30, .5, -3, 2.2], [41, .3, -2.8, 2.05], [63, .1, -2.6, 1.75]])
  fin(k, [[-34.9, -2.7], [-34, -2.7], [-34, -14.8], [-34.9, -15]], 3.9, { m, b: .3 })
  // the wood above the barrel, its hump in front of the sight
  W([[26.4, 2.3, -.4, 1.5], [27.3, 3.2, -.4, 1.75], [29, 3, -.4, 1.75], [34, 2.1, -.5, 1.7], [41, 1.75, -.6, 1.62], [62.8, 1.55, -.6, 1.45]], 10)
  // the action: the ring, the open way, the bridge; the bolt with its handle and the cocking piece
  turn([[0, 9.6], [1.65, 9.6], [1.65, 17.4], [1.3, 18], [0, 18]]); turn([[0, -1.6], [1.5, -1.6], [1.5, 2.4], [0, 2.4]]); k.at(-1.25, -.15, 6, () => k.box(.7, 1.1, 8, { m, b: .1 })); k.at(1.25, .35, 6, () => k.box(.7, 1.9, 8, { m, b: .1 })); box(0, -.2, 6, 2, .5, 7.6, 'ink', 0)
  const z = open ? -8.5 : 0, a = open ? 1.02 : -.5, c = Math.cos(a), s = Math.sin(a)
  turn([[0, -6.5 + z], [.95, -6.3 + z], [.95, -1.6 + z], [.86, -1.4 + z], [.86, open ? -1.5 : 9.6], [0, open ? -1.5 : 9.6]], m, 9); turn([[0, -9 + z], [.72, -8.9 + z], [1.0, -8.2 + z], [.62, -7.4 + z], [.55, -6.4 + z], [0, -6.4 + z]], m, 8); if (open) k.at(0, .25, 9.2, () => turn([[0, 0], [.6, 0], [.6, .5], [0, .5]], 'ink', 7))
  k.tube([[-.6 * c, .6 * s, -2.2 + z], [-2.6 * c, 2.6 * s, -2.3 + z], [-4.9 * c, 4.9 * s, -3 + z]], .48, { m, n: 6, step: 1 }); k.at(-5.5 * c, 5.5 * s, -3.2 + z, () => k.lathe([[0, -1], [.7, -.75], [1, 0], [.7, .75], [0, 1]], { n: 8, m, soft: true })); if (!open) box(1.5, .9, -.4, 1.2, 1.5, .6); k.at(0, 1.4, -5.1 + z, () => k.box(.5, 1.5, 1.3, { m, b: .1 }))
  // the leaf sight, lying down on its base
  box(0, 1.75, 21.6, 1.9, .9, 8.2); box(0, 2.35, 21.2, 1.5, .35, 6.4); box(0, 2.75, 23.4, 1.9, .5, 1.1); k.mirror(() => box(.95, 2.2, 18.4, .35, 1, 1.6))
  // barrel, bands, front sight, the floor of the box, guard and trigger
  turn([[.82, 62.5], [.78, 75.2], [.62, 75.5], [.4, 75.5], [.4, 75], [0, 75]], m, 9); turn([[.8, 71.4], [1.15, 71.5], [1.15, 74.3], [.8, 74.4]], m, 9); box(0, 1.5, 72.9, .9, .6, 2.6); box(0, 2.1, 72.9, .22, 1, 1.2)
  for (const [y, l, w, h] of [[41, 1.5, 4.35, 5]]) k.at(0, -.55, y, () => k.box(w, h, l, { m, b: .6 })); k.at(0, -.5, 65.5, () => k.box(3.6, 4.5, 4.4, { m, b: .6 })); box(0, -3.1, 66, 1.1, .9, 3.4); k.tube([[-.9, -3.1, 64.2], [-.9, -4.7, 64.4], [.9, -4.7, 64.4], [.9, -3.1, 64.2]], .24, { m, n: 4, step: 2 })
  box(0, -3.55, 8.6, 1.9, .4, 10.8); k.tube([[0, -3.9, -5.4], [0, -5.9, -4.4], [0, -6.7, -2.2], [0, -6.6, .6], [0, -5.4, 2.6], [0, -3.7, 3.3]], .42, { m, n: 5, step: 1 }); k.tube([[0, -3.8, -1.2], [0, -4.9, -.9], [0, -5.9, -.1]], .36, { m, n: 5, step: 1 })
  // the two eyes of the sling, and the sling drawn tight between them
  const eye = (y, z) => k.tube([[-1.9, y, z], [-1.9, y - 1.5, z], [1.9, y - 1.5, z], [1.9, y, z]], .26, { m, n: 4, step: 2 }); eye(-3, 41); eye(-12.2, -26)
  if (st) { const low = z => -4.4 - (41 - z) * .139 - sag * Math.sin(clamp((41 - z) / 66.6, 0, 1) * PI) ** .6, P = [41, 39.6, 37, 33, 26, 18, 8, -4, -14, -21, -25.6]; ribbon(k, P.map(z => [[0, low(z), z], unit([0, -1, (low(z + 1) - low(z - 1)) / 2])]), 2.9, .32, { m: st, under: true }); for (const z of [36.6, -19.5]) k.at(0, low(z), z, () => k.box(3.6, .9, 2.2, { m, b: .2 }), [Math.atan((low(z - 1) - low(z + 1)) / 2), 0, 0]) }
} }
/** The M1903 with its bolt drawn back, held at the knob of the bolt, which looks out between thumb and first finger: for a man who loads again. */
const boltM1903 = { ...m1903, trigger: false, grip: { at: [-5.0, .7, -12.4], bar: [.36, .9, .15], thick: 1.2 } }

// ================================================================ badges
const WORD = [[[[0, 0], [0, 1], [.7, 1], [.95, .78], [.7, .53], [1, .27], [.75, 0], [0, 0]], [[0, .53], [.7, .53]]], [[[0, 0], [0, 1], [.75, 1], [1, .76], [.75, .5], [0, .5]], [[.5, .5], [1, 0]]], [[[0, 0], [.5, 1], [1, 0]], [[.22, .34], [.78, .34]]], [[[.95, .84], [.7, 1], [.25, 1], [0, .76], [.25, .54], [.75, .46], [1, .24], [.75, 0], [.25, 0], [0, .16]]], [[[.5, 0], [.5, 1]]], [[[0, 1], [0, 0], [.9, 0]]]]
const SHIELD = [[-2.28, 3.58], [0, 3.38], [2.33, 3.58], [3.37, 2.65], [3.12, .17], [2.56, -1.3], [1.43, -2.76], [.42, -3.55], [-.43, -3.5], [-1.38, -2.8], [-2.57, -1.35], [-3.13, .28], [-3.43, 2.6]]
/** The green shield with the word BRASIL in white, high on the left sleeve S of every man of the force from February 1944. m: the slot of its ground, tone: how dark (toned() of us-dress.js), white: the slot of the letters. */
export const brasilShield = (k, S, { m = 'main', tone = .0, white = 'glow', y = -.34, v = -PI / 2 } = {}) => {
  const T = sewn(k, S, y, v, { id: 92 }); toned(k, { ink: [m, tone] }, () => T.area(SHIELD, 'ink', .12, { from: [0, .4] })); T.stroke([...SHIELD, SHIELD[0]].map(([a, b]) => [a * .955, b * .955 + .01]), .16, 'ink', .2)
  const w = [.78, .78, .84, .76, .28, .72], gap = .24; let x = -(w.reduce((a, b) => a + b, 0) + gap * 5) / 2; WORD.forEach((L, i) => { for (const P of L) T.stroke(P.map(([a, b]) => [x + a * w[i], .1 + b * 1.5]), .26, white, .26); x += w[i] + gap })
}

/** The rank of an officer of the force: plain five-pointed stars in a row, embroidered in light grey. n: two for a first lieutenant, three for a captain. r: their size in centimetres. For the left side of the side cap (badge of garrisonCap()) and for shoulder straps. */
export const febStars = (k, { n = 2, r = 1.05, gap = 2.7, m = 'glow' } = {}) => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * gap, 0, 0, () => k.plate(Array.from({ length: 10 }, (_, j) => { const a = j / 5 * PI, q = j % 2 ? r * .45 : r; return [Math.sin(a) * q, -Math.cos(a) * q] }), .22, { m, b: .05 }), [PI / 2, 0, 0]) }

// ================================================================ clothes
const BLOUSE = [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.3, .85, .8, -.12, .055, .11, .7], [.28, -.9, .8, .12, .055, .11, .7], [.3, 2.3, .9, -.2, .05, .11, .7], [.32, -2.3, .9, .2, .05, .11, .7], [.26, .2, .6, .1, .04, .1, .6], [1.0, -.1, .7, -.3, .03, .1]]
/** The rows of a blouse that the belt pulls in. */
const pulled = fat => trunk(fat).map(r => { const y = -r[0], d = y > .2 && y < .7 ? .045 : y < .05 && y > -.05 ? -.02 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] })
/**
 * The blouse B-2 of 1944: thick grey-green wool, cut like a short working blouse and worn with its hem in the trousers under the belt. A large collar with long points, open at the throat or shut (shut), five dark buttons in front, two patch pockets with a pointed flap and one button, shoulder straps, plain sleeves with a button at the cuff.
 * neck(k, S): what is seen in the open neck. badge(k, S, s): what is sewn on the sleeves. rank(k, S): what is on the shoulder straps. legs: the slot of the trousers.
 */
export const febBlouse = ({ m = 'main', legs = 'main', stud = 'ink', fat = .03, neck, badge, rank } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); badge?.(k, S, s); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .36; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .016, { even: true, seg: 6 }); seam(k, S, [[y, -1.75], [y - .28, -1.78]], .016); button(k, S, y - .16, -1.98, { m: stud, r: .8 }); return S },
    torso(k) {
      const S = cloth(k, pulled(fat), { m, n: 26, seg: 2, id: 65, folds: BLOUSE, open: true }); neck?.(k, S)
      foldCollar(k, S, ...openCollar({ neck: 2.62, start: [1.97, .06], tip: [1.6, .5], fall: .36 }), { m, off: .055, h: .035 })
      // the edge of the front, its stitches, the buttons
      pen(k, S, [[1.95, -.085], [1.2, -.085], [.5, -.085], [0, -.085]], .016, { even: true }); seam(k, S, [[1.9, .07], [1.0, .07], [0, .07]], .01); for (const y of [1.52, 1.1, .68, .26]) button(k, S, y, 0, { m: stud, r: .95 })
      k.mirror(() => patchPocket(k, S, [1.54, .68], [.32, 1.0], { m, flap: .3, point: .1, stud, h: .026 }))
      k.mirror(() => { flat(k, S, [[2.2, 1.36], [2.27, 1.55], [2.2, 1.74], [1.9, 1.78], [1.9, 1.33]], { m, h: .05 }); button(k, S, 2.2, 1.55, { m: stud, r: .8, d: .05 }) }); rank?.(k, S); return S
    },
    pelvis(k) { const S = cloth(k, [[-.04, .02, .93, .67, .59, 2.3], [.04, .02, .97, .7, .63, 2.3], [.2, .02, .98, .7, .66, 2.3], [.42, .02, 1.0, .69, .7, 2.3]], { m: legs, n: 22, id: 63 }); pen(k, S, [[-.2, .03], [-.42, .03]], .018, { even: true }); return S },
  }
}
const SEAT = [[-.4, 0, .9, .62, .56, 2.3], [.05, 0, .93, .64, .58, 2.3], [.45, 0, 1.05, .665, .7, 2.4], [.85, 0, 1.095, .645, .745, 2.6], [1.1, 0, 1.03, .575, .665, 2.7]]
const LEG = [[-.15, 0, .47, .48, .54, 2.1], [.25, 0, .54, .545, .605, 2.2], [.95, .02, .515, .535, .555, 2.2], [1.7, .03, .47, .49, .48, 2.1]]
/** How far the front of a body through rows lies from its middle at the height y, x beside it. */
const front = (rows, y, x) => { const d = -y; let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < d) i++; const t = clamp((d - rows[i][0]) / (rows[i + 1][0] - rows[i][0]), 0, 1), [, z, w, f, , e] = rows[i].map((a, j) => lerp(a, rows[i + 1][j], t)), q = Math.abs(x) / w; return q >= 1 ? -9 : z + f * (1 - q ** e) ** (1 / e) }
/**
 * The trousers that belong to the blouse: a large patch pocket with round corners in front of each hip, its mouth level a hand's breadth below the belt; straight roomy legs, pulled in by the leggings or the cuffs of the boots.
 * web: the slot of the leggings, cord: that of their lace. swing: how far each thigh is turned forward, left and right, in radians: then the pockets lie on hip and thigh. drop: how high the waist stands above the hip. boot: the same over boots with buckles: give { to, wear, boots } of trousers().
 */
export const febTrousers = ({ m = 'main', web = 'panel', shoe = 'frame', y = 1.06, fat = .04, cord, swing = [0, 0], drop = .9, boot } = {}) => {
  const T = trousers({ m, fat, to: y - .06, puff: .08, fly: false, boots: { m: shoe, cap: false, lace: 'ink' }, wear: boot ? undefined : leggings({ m: web, y, cord }), ...boot })
  return { ...T, cloth: m, seat(k) { const S = T.seat(k); seam(k, S, [[-.06, .09], [-.6, .09], [-.84, .07], [-.97, .01]], .012); k.mirror(() => seam(k, S, [[-.06, 1.5], [-.6, 1.52], [-1.0, 1.55]], .012)); seam(k, S, [[-.06, PI], [-.7, PI], [-1.3, PI]], .012); return S }, thigh(k, a, s) {
    const S = T.thigh(k, a, s), g = swing[s > 0 ? 0 : 1], c = Math.cos(g), n = Math.sin(g)
    // the front of hip and thigh as one surface, in the places of the thigh
    const z = (x, y) => {
      const leg = front(LEG, y, x) + fat; let hip = leg; for (let i = 0; i < 3; i++) hip = (front(SEAT, y * c + hip * n - drop, x + .54) + fat * .5 + y * n) / c
      const e = .07, q = clamp(.5 + (hip - leg) / (2 * e), 0, 1); return lerp(leg, hip, q) + e * q * (1 - q)
    }
    const at = (x, y, d = 0) => { const e = .02, nx = -(z(x + e, y) - z(x - e, y)) / 2 / e, ny = -(z(x, y + e) - z(x, y - e)) / 2 / e, o = unit([nx, ny, 1]); return [[x, y, z(x, y)].map((p, i) => p + o[i] * d), o] }
    const X = [-.34, .46], Y = [.5, -.5], r = .2, half = y => { const t = clamp((Y[1] + r - y) / r, 0, 1); return (X[1] - X[0]) / 2 - r * (1 - Math.sqrt(1 - t * t * .98)) }, mid = (X[0] + X[1]) / 2, P = (p, q, d) => { const y = lerp(Y[0], Y[1], p); return at(mid + (q * 2 - 1) * half(y), y - .05 * q, d) }
    surf(k, (p, q) => P(p, q, p === 0 ? .03 : p === 1 || q === 0 || q === 1 ? -.03 : .028)[0], { m, ps: [0, .12, .3, .5, .7, .85, .95, 1], qs: [0, .03, .2, .4, .6, .8, .97, 1], id: 88 }); surf(k, (p, q) => P(0, q, .03 - .06 * p)[0], { m, ps: 1, qs: 6, turn: true, id: 88 })
    const run = (L, w, d = .034) => ribbon(k, L.map(([p, q]) => P(p, q, d)), w, .001, { m: 'ink' }); run([[.11, .03], [.11, .35], [.11, .65], [.11, .97]], .012); run([[.01, .0], [.01, .3], [.01, .7], [.01, 1]], .026, .032)
    return S
  } }
}

const DRAPED = [[1.42, 1.3, .9, .5, .05, .2], [1.42, -1.3, .9, -.5, .05, .2], [.66, 1.3, 1.1, -.3, .045, .2], [.6, -1.3, 1.1, .3, .045, .2], [.9, 2.6, 1.0, -.5, .05, .2], [.9, -2.6, 1.0, .5, .05, .2]]
/** A large domed button of a coat, round and dark, with the small ring in its middle. */
const knob = (k, S, y, v, { m = 'frame', r = 1.5, d = 0 } = {}) => lay(k, S, y, v, () => { k.lathe([[r, 0], [r * .97, .35], [r * .7, .75], [r * .3, .85]], { axis: 'z', n: 12, m }); k.lathe([[r * .3, .85], [0, .8]], { axis: 'z', n: 8, m: 'ink' }) }, { d })
/**
 * The short wool coat of the force, the jaquetao: thick grey-green wool, cut loose to the middle of the thigh, double-breasted with four pairs of large dark buttons, a broad collar and broad lapels over shirt and tie, a large pocket sewn on each side with a level slit, a strap with one button on each sleeve. No badge and no rank is worn on it, and no belt over it.
 * shirt, tie: their slots. long: how far it goes below the waist. bare: how far the left sleeve has slipped back from the wrist.
 */
export const febCoat = ({ m = 'main', shirt = 'rubber', tie = 'trim', stud = 'frame', long = 1.72, bare = 0 } = {}) => {
  const A = coats.smock({ m, fat: .1 }), edge = -.46, B = .44
  return {
    upper: (k, a, s) => A.upper(k, a, s),
    fore(k, b, s) { if (s > 0 && bare) bareFore(k, b, s); const e = b - (s > 0 ? bare : 0), y = -e + .44, S = cloth(k, [[-.35, .03, .06, .06, .06], [-.31, .03, .19, .19, .19], [-.18, .04, .35, .37, .34], [.06, .03, .385, .415, .385], [.5, 0, .37, .385, .38], [Math.min(1, e - .1), 0, .335, .335, .335], [e - .02, 0, .31, .31, .31], [e + .06, 0, .27, .27, .27]], { m, n: 20, seg: 2.6, id: s > 0 ? 61 : 62, folds: [[-.14, PI, 2.3, -.06, .06, .09], [-.42, PI + .15, 2.0, -.2, .05, .1], [-.74, PI + .4, 1.6, -.32, .03, .1, .8]] }); elbow(k, S, s, m); flat(k, S, [[y + .13, -3.9], [y + .13, -1.7], [y + .07, -1.5], [y - .07, -1.5], [y - .13, -1.7], [y - .13, -3.9]], { m, h: .035 }); knob(k, S, y, -1.72, { m: stud, r: 1.15, d: .035 }); return S },
    torso(k) {
      const S = cloth(k, [...trunk(.08).slice(0, 5), [-1.4, 0, 1.17, .82, .71, 2.5], [-.95, .01, 1.17, .85, .71, 2.5], [-.45, .01, 1.14, .825, .7, 2.4], [-.1, .01, 1.156, .844, .722, 2.4], [.06, .01, 1.17, .858, .742, 2.4]], { m, n: 28, seg: 2, id: 65, open: true, folds: DRAPED })
      shirtTie(k, S, { shirt, tie, to: 1.22, w: .5 })
      // the lapels, his left one over the right one, and the collar above them
      flat(k, S, [[1.2, .1], [1.56, -.24], [2.0, -.4], [2.2, -.38], [1.96, -.86], [1.84, -.78], [1.78, -1.06], [1.36, -.56]], { m, h: .055, size: .22 }); flat(k, S, [[1.1, edge], [1.24, -.18], [1.56, .2], [2.0, .4], [2.2, .38], [1.96, .86], [1.84, .78], [1.78, 1.06], [1.3, .42]], { m, h: .08, size: .22 })
      foldCollar(k, S, [[2.08, .42], [2.24, .6], [2.37, .86], [2.55, 1.4], [2.66, 2.2], [2.69, PI]], [[1.76, .9], [1.9, 1.12], [2.03, 1.24], [2.16, 1.6], [2.16, 2.2], [2.16, PI]], { m, off: .075, h: .05 })
      pen(k, S, [[1.1, edge], [.6, edge - .01], [-.04, edge - .01]], .03, { even: true, d: .02 }); seam(k, S, [[1.08, edge + .04], [.6, edge + .03], [-.04, edge + .03]], .011); for (const y of [.96, .2]) for (const v of [B, -B + .02]) knob(k, S, y, v + (v < 0 ? .12 : 0), { m: stud, r: 1.5, d: .02 })
      k.mirror(() => { flat(k, S, [[.66, .78], [.66, 1.34], [.56, 1.34], [.56, .78]], { m, h: .035 }); pen(k, S, [[.61, .8], [.61, 1.32]], .026, { even: true, d: .05 }); seam(k, S, [[.56, .78], [-.04, .78]], .013); seam(k, S, [[.56, 1.34], [-.04, 1.36]], .013) })
      pen(k, S, [[1.86, 2.3], [1.2, 2.5], [.2, 2.56]], .014, { even: true }); return S
    },
    pelvis(k) {
      const S = cloth(k, [[-.09, .01, 1.08, .76, .65, 2.4], [-.05, .01, 1.146, .834, .716, 2.4], [.06, .01, 1.162, .848, .734, 2.4], [.3, .01, 1.19, .87, .79, 2.4], [.8, .01, 1.24, .9, .86, 2.5], [1.3, .01, 1.28, .94, .9, 2.5], [long, .01, 1.29, .97, .92, 2.6], [long + .02, .01, 1.27, .95, .9, 2.6], [long - .02, .01, 1.2, .88, .83, 2.6]], { m, n: 30, seg: 2, id: 65, folds: [[-.9, 2.0, .9, 1.1, .05, .2, .3], [-.9, -2.0, .9, -1.1, .05, .2, .3], [-1.0, 2.8, .9, 1.2, .05, .22, .3], [-1.0, -2.7, .9, -1.2, .05, .22, .3], [-1.1, 1.0, .8, 1.1, .035, .2, .3], [-1.1, -.9, .8, -1.1, .035, .2, .3]] })
      pen(k, S, [[.02, edge - .01], [-.8, edge - .01], [-long + .01, edge]], .03, { even: true, d: .012 }); seam(k, S, [[.02, edge + .03], [-.8, edge + .03], [-long + .06, edge + .04]], .011); for (const y of [-.56, -1.3]) for (const v of [B, -B + .14]) knob(k, S, y, v, { m: stud, r: 1.5, d: .015 })
      k.mirror(() => { seam(k, S, [[.02, .78], [-.72, .78], [-.82, .84], [-.82, 1.3], [-.72, 1.36], [.02, 1.36]], .013) }); seam(k, S, Array.from({ length: 25 }, (_, i) => [-long + .1, edge + .05 + i / 24 * (2 * PI - .1)]), .009); return S
    },
  }
}

/** A wrist watch on a leather band, drawn in the frame of the hand that wears it, its face on the back of the wrist. For the option hand of soldier(), after hand(). */
export const wristWatch = (k, { band = 'frame', steel = 'metal', face = 'glow', z = -9.8, x = 1.56, y = -.35, rx = 2.45, ry = 3.1 } = {}) => cm(k, () => {
  const P = (q, d) => [x + Math.cos(q * 2 * PI) * (rx + d), y + Math.sin(q * 2 * PI) * (ry + d), z]; ribbon(k, Array.from({ length: 19 }, (_, i) => [P(i / 18, .1), unit(sub(P(i / 18, 1), P(i / 18, 0)))]), 1.7, .25, { m: band })
  k.at(x + rx, y, z, () => { k.lathe([[1.75, 0], [1.75, .6], [1.45, .85]], { axis: 'x', n: 14, m: steel }); k.lathe([[1.5, .8], [0, .82]], { axis: 'x', n: 14, m: face }); k.at(.86, 0, .35, () => k.box(.08, .2, .9, { m: 'ink', b: 0 })); k.at(.86, .3, -.1, () => k.box(.08, .75, .2, { m: 'ink', b: 0 })); k.at(.4, 0, 1.95, () => k.box(.5, .5, .4, { m: steel, b: .1 })) })
})
/** A thin strap on the surface S through places [y, v, d], d how many centimetres it lies off the cloth there: for one that runs from a coat down to the shirt and under a collar. rings: two points in the air, where it begins and ends with a snap hook. */
const lace = (k, S, P, w = 1.1, { m = 'frame', h = .35, rings, steel = 'metal' } = {}) => {
  const C = new CatmullRomCurve3(P.map(p => new Vector3(...p)), false, 'catmullrom', .5), n = P.length * 4; let L = Array.from({ length: n + 1 }, (_, i) => { const { x, y, z } = C.getPoint(i / n), u = S.to(x); return [S(u, y, z * CM), S.normal(u, y)] })
  if (rings) L = hooked(k, L, rings, { w, steel })
  ribbon(k, L, w * CM, h * CM, { m, under: true })
}
/**
 * A weapon g slung across the back, the muzzle up behind his right shoulder, its right side outward; its sling runs over that shoulder and down across the breast to the left hip and back to the butt. For chest(k, S) of soldier(); the other way round see acrossBack() of us-riflemen.js.
 * at: where the place mid of the weapon lies (in centimetres from its trigger), tilt: how far it leans to his right, lean: how far its muzzle lies nearer to him than its butt, ends: where the sling is fixed, in centimetres of the weapon. behind: where the sling runs between the left hip and the butt, over a coat or a jacket.
 */
export const behindRight = (k, S, g, { at = [-.1, .5, -.94], tilt = .5, lean = .085, mid = -4, ends = [[0, -5.6, 29.4], [0, -19.2, -36.2]], behind = [[.98, -.3, -.84], [.54, -.9, -.93], [.14, -1.36, -.975]], m = 'trim', w = 2.9, options = {} } = {}) => {
  const c = Math.cos(tilt), s = Math.sin(tilt), cl = Math.cos(lean), sl = Math.sin(lean), X = [s * sl, -c * sl, cl], Y = [c, s, 0], Z = [-s * cl, c * cl, sl], on = ([x, y, z]) => at.map((p, i) => p + (x * X[i] + y * Y[i] + (z - mid) * Z[i]) * CM), lie = (y, v, d = 1.3) => S(S.to(y), v, d * CM)
  put(k, at, Y, () => cm(k, () => k.at(0, 0, -mid, () => g.draw(k, { strap: null, ...options }))), Z)
  const T = [on(ends[0]), lie(1.98, -2.05, 2), lie(2.08, -1.72, 1.7), lie(2.05, -1.48, 1.7), lie(1.84, -1.2, 1.8), lie(1.62, -.86, 2.2), lie(1.3, -.4, 2.2), lie(.8, .24, 1.6), lie(.4, .8), lie(.16, 1.4, 1.8), lie(0, 1.95, 2.2), ...behind, on(ends[1])], curve = new CatmullRomCurve3(T.map(p => new Vector3(...p)), false, 'centripetal'), n = 44, out = ([x, y, z]) => unit([x * .9, y > 2 ? (y - 1.9) * 2.4 : 0, z + .05])
  ribbon(k, Array.from({ length: n + 1 }, (_, i) => { const p = curve.getPoint(i / n).toArray(); return [p, out(p)] }), w * CM, .4 * CM, { m, under: true })
}

// ================================================================ the men
// A private of the 6th Infantry Regiment of the Brazilian force in the valley of the Serchio, Italy, October 1944: he has just fired and draws the bolt of his Springfield back, his eyes on the slope before him. The thick grey-green blouse and trousers of his own army with the green shield BRASIL on the left sleeve, the rest American: bare helmet, the belt with ten pockets, a cotton bandolier, bottle, bandage, bayonet, canvas leggings over russet shoes.
models['br-inf-rifleman'] = {
  family: 'us-brazilians', real: true,
  paint: { main: '#6e6d55', panel: '#aea17a', trim: '#8c815a', frame: '#64402c', metal: '#474a48', rubber: '#50543a', glow: '#f2efe2', accent: '#a06d4b', ink: '#15120f', glass: '#8f8a72' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-1.0, .46, .34], rot: [-.36, .46, .1], right: [-.8, -1, -.9], palm: [-1, 0, .1], left: [.7, -1, -.1], palm2: [-.6, -.8, .15] }, bones: { foot: [.68, 1.0, -.82], waist: 6.06, hip: [.54, 5.16], chest: .32, bow: .06 }, look: .2,
    gun: boltM1903, gunOptions: { open: true, sag: 6 }, coat: febBlouse({ badge: (k, S, s) => s > 0 && brasilShield(k, S), neck: (k, S) => patch(k, S, [[1.95, .0], [2.2, .24], [2.34, .5], [2.34, -.5], [2.2, -.24]], 'accent', { d: .03, size: .22, id: 70 }) }), legs: febTrousers({ swing: [.46, .12] }),
    head(k) { fieldFace(k, { who: { nose: .35, brow: .7, eye: .5, jaw: .35, chin: .5, cheek: .1, lips: .35, lid: .5, iris: 'ink', brows: [.05, 1, .15], mouth: [2.4, -.04] }, stubble: .5, tired: .8, hair: 'ink', beard: 'clipped' }); helmetM1(k, { strap: 'back' }) },
    belt(k, S) { cartridgeBelt(k, S); canteen(k, S); firstAid(k, S); hang(k, S, -.2, 1.62, () => bayonet(k, { m: 'rubber' }), { off: 1.5 }) },
    chest(k, S) { bandolier(k, S) },
  }),
}

// A first lieutenant who leads a platoon of the Brazilian force below Monte Castello, Italy, on the morning of 12 December 1944: he looks at his watch and waits for the minute of the attack, his thumb in the sling of the Thompson on his back. The short wool coat of his own army over shirt and tie, without rank or badge; two light stars on the left side of the side cap say what he is. Trousers of the same wool in American boots with two buckles. Field glasses on the breast, the map case at the left hip.
const CASE = caseRings()
models['br-inf-officer'] = {
  family: 'us-brazilians', real: true,
  paint: { main: '#67664e', panel: '#6e6d55', trim: '#8c815a', frame: '#4e3022', metal: '#3c4042', rubber: '#99916e', glow: '#eceade', accent: '#c99170', ink: '#15120f', glass: '#8f8a72' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.56, 1.37, .98], rot: [0, 0, 0], right: [-.7, -1, -.3], palm: [-.55, .1, .8], free: true }, bones: { ...STAND, foot: [.6, .34, -.42], hip: [.54, 5.36], waist: 6.26, bow: 0, chest: 0 }, look: .22,
    gun: { len: 0, muzzle: 0, trigger: false, grip: { at: [0, 0, 0], bar: [-.7, .7, -.1], thick: 1.2 }, draw(k) { k.box(.01, .01, .01) } },
    left: { at: [-.02, 1.5, 1.42], rot: [0, 0, 0], draw(k) { k.box(.001, .001, .001) }, grip: { at: [0, 0, 0], bar: [-.38, 0, -.93], back: [.37, .92, -.15], thick: 1.2, pole: [.9, -.8, 0] }, swing: .01 },
    hand: (n => (k, q) => { hand(k, q); if (n++ % 2) wristWatch(k) })(0),
    coat: febCoat({ bare: .5, tie: 'panel' }), legs: febTrousers({ m: 'panel', boot: { to: 1.44, boots: { m: 'frame', lace: 'ink' }, wear: buckleBoots() }, drop: .9, swing: [.1, .05] }),
    head(k) { k.at(0, 0, 0, () => { fieldFace(k, { who: 'd', stubble: .25, tired: .7, hair: 'ink' }); garrisonCap(k, { m: 'panel', pipe: null, badge: q => febStars(q) }) }, [.3, 0, .06]) },
    belt(k, S) { hang(k, S, -.42, 1.62, () => { mapCase38(k); CASE.note(k) }, { off: 1 }) },
    chest(k, S) { behindRight(k, S, guns.thompson); lace(k, S, [[.5, .8, 1.3], [.72, .58, 1.1], [1.02, .2, 1.2], [1.5, -.36, 2], [1.74, -.68, 1.6], [1.92, -.96, .5], [2.1, -1.3, .1], [2.2, -1.78, .1], [2.06, -2.2, .2], [1.8, -2.45, .9], [1.2, -PI, 1.1], [.78, -3.58, 1.1], [.46, -3.86, 1.3]], 2.8, { m: 'trim', h: .45, rings: CASE.to(k) }); k.mirror(() => lace(k, S, [[.48, .19, 2], [.9, .26, 2], [1.3, .17, 2], [1.66, .2, 1.7], [1.94, .31, 1.3], [2.1, .39, .9], [2.22, .55, .3], [2.3, .8, -.2]])); hang(k, S, .74, 0, () => k.at(0, 0, 2.2, () => glasses(k), [.1, 0, 0]), { off: 1.2 }) },
    more: stance({ left: [.6, .34, .3], right: [.64, -.42, .4], tilt: .02 }),
  }),
}
